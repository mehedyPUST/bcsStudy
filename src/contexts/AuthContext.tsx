'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';
import { syncMongoAction } from '@/src/lib/mongoSync';
import {
  assertValidString,
  clampInt,
  emailToDocId,
  FIELD_LIMITS,
  isAdminEmail,
  isValidGmailAddress,
  normalizeEmail,
  truncateUtf8,
} from '@/src/lib/validation';
import type {
  AccessCheckStatus,
  SignupRequestRecord,
  UserProfileRecord,
} from '@/src/types/bcs';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  isAdmin: boolean;
  accessStatus: AccessCheckStatus;
  signupRequest: SignupRequestRecord | null;
  authLoading: boolean;
  profileReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAccessStatus: () => Promise<void>;
  updateProfileSettings: (updates: {
    displayName: string;
    targetBcs: string;
    dailyGoalMinutes: number;
    examDate: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessStatus, setAccessStatus] = useState<AccessCheckStatus>('loading');
  const [signupRequest, setSignupRequest] = useState<SignupRequestRecord | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileReady, setProfileReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const profileUnsubRef = useRef<(() => void) | null>(null);

  const teardownProfileListener = useCallback(() => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
    setProfile(null);
    setProfileReady(false);
  }, []);

  const attachApprovedProfile = useCallback(
    async (firebaseUser: User, fallbackTargetBcs = '47th BCS') => {
      const profilePath = `users/${firebaseUser.uid}`;
      const profileRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snapshot = await getDoc(profileRef);
        if (!snapshot.exists()) {
          const fallbackName = truncateUtf8(
            firebaseUser.displayName || 'BCS Aspirant',
            FIELD_LIMITS.displayNameMaxBytes
          );
          const cleanName = fallbackName || 'BCS Aspirant';
          const cleanTarget = fallbackTargetBcs || '47th BCS';
          await setDoc(profileRef, {
            uid: firebaseUser.uid,
            displayName: cleanName,
            targetBcs: cleanTarget,
            dailyGoalMinutes: 240,
            examDate: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          void syncMongoAction('upsertProfile', {
            displayName: cleanName,
            targetBcs: cleanTarget,
            dailyGoalMinutes: 240,
            examDate: '',
          });
        }

        if (profileUnsubRef.current) {
          profileUnsubRef.current();
        }
        profileUnsubRef.current = onSnapshot(
          profileRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfileRecord);
              setProfileReady(true);
            }
            setAuthLoading(false);
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, profilePath);
          }
        );
      } catch (error) {
        setAuthLoading(false);
        setProfileReady(false);
        handleFirestoreError(error, OperationType.WRITE, profilePath);
      }
    },
    []
  );

  useEffect(() => {
    let unsubApproved: (() => void) | null = null;
    let unsubRequest: (() => void) | null = null;

    const cleanupAccessListeners = () => {
      if (unsubApproved) {
        unsubApproved();
        unsubApproved = null;
      }
      if (unsubRequest) {
        unsubRequest();
        unsubRequest = null;
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      cleanupAccessListeners();
      teardownProfileListener();

      setUser(firebaseUser);
      setAuthError(null);
      setSignupRequest(null);

      if (!firebaseUser) {
        setIsAdmin(false);
        setAccessStatus('signed_out');
        setAuthLoading(false);
        return;
      }

      const email = normalizeEmail(firebaseUser.email || '');
      const adminUser = Boolean(firebaseUser.emailVerified && isAdminEmail(email));
      setIsAdmin(adminUser);

      if (adminUser) {
        setAccessStatus('approved');
        await attachApprovedProfile(firebaseUser, '47th BCS');
        return;
      }

      if (!firebaseUser.emailVerified || !isValidGmailAddress(email)) {
        setAccessStatus('not_gmail');
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      const emailDocId = emailToDocId(email);
      const approvedPath = `approvedUsers/${emailDocId}`;
      const requestPath = `signupRequests/${emailDocId}`;
      const approvedRef = doc(db, 'approvedUsers', emailDocId);
      const requestRef = doc(db, 'signupRequests', emailDocId);

      let approvedExists = false;
      let requestSnapshotData: SignupRequestRecord | null = null;
      let approvedChecked = false;
      let requestChecked = false;

      const syncGateState = async () => {
        if (!approvedChecked) return;
        if (approvedExists) {
          setAccessStatus('approved');
          if (!profileUnsubRef.current) {
            await attachApprovedProfile(
              firebaseUser,
              requestSnapshotData?.targetBcs || '47th BCS'
            );
          }
          return;
        }

        teardownProfileListener();
        if (!requestChecked) return;

        if (requestSnapshotData) {
          setAccessStatus(
            requestSnapshotData.status === 'declined' ? 'declined' : 'pending'
          );
        } else {
          setAccessStatus('unregistered');
        }
        setAuthLoading(false);
      };

      unsubApproved = onSnapshot(
        approvedRef,
        (docSnap) => {
          approvedChecked = true;
          approvedExists =
            docSnap.exists() && docSnap.data()?.status === 'approved';
          void syncGateState();
        },
        (error) => {
          setAuthLoading(false);
          handleFirestoreError(error, OperationType.GET, approvedPath);
        }
      );

      unsubRequest = onSnapshot(
        requestRef,
        (docSnap) => {
          requestChecked = true;
          requestSnapshotData = docSnap.exists()
            ? ({
                id: docSnap.id,
                ...(docSnap.data() as Omit<SignupRequestRecord, 'id'>),
              } satisfies SignupRequestRecord)
            : null;
          setSignupRequest(requestSnapshotData);
          void syncGateState();
        },
        (error) => {
          setAuthLoading(false);
          handleFirestoreError(error, OperationType.GET, requestPath);
        }
      );
    });

    return () => {
      cleanupAccessListeners();
      teardownProfileListener();
      unsubscribeAuth();
    };
  }, [attachApprovedProfile, teardownProfileListener]);

  const signInWithGoogle = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not sign in with Google.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in did not complete. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const refreshAccessStatus = async () => {
    if (!user) return;
    const email = normalizeEmail(user.email || '');
    if (!user.emailVerified || !isValidGmailAddress(email)) return;
    if (isAdminEmail(email)) {
      setIsAdmin(true);
      setAccessStatus('approved');
      return;
    }

    const emailDocId = emailToDocId(email);
    const approvedRef = doc(db, 'approvedUsers', emailDocId);
    const requestRef = doc(db, 'signupRequests', emailDocId);

    try {
      const [approvedSnap, reqSnap] = await Promise.all([
        getDoc(approvedRef),
        getDoc(requestRef),
      ]);
      if (approvedSnap.exists() && approvedSnap.data()?.status === 'approved') {
        setAccessStatus('approved');
        await attachApprovedProfile(user);
        return;
      }
      if (reqSnap.exists()) {
        const data = {
          id: reqSnap.id,
          ...(reqSnap.data() as Omit<SignupRequestRecord, 'id'>),
        };
        setSignupRequest(data);
        setAccessStatus(data.status === 'declined' ? 'declined' : 'pending');
      } else {
        setSignupRequest(null);
        setAccessStatus('unregistered');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `approvedUsers/${emailDocId}`);
    }
  };

  const updateProfileSettings = async (updates: {
    displayName: string;
    targetBcs: string;
    dailyGoalMinutes: number;
    examDate: string;
  }) => {
    if (!user || accessStatus !== 'approved') return;
    const profilePath = `users/${user.uid}`;
    const cleanName = assertValidString(
      updates.displayName,
      'Display name',
      1,
      FIELD_LIMITS.displayNameMaxBytes
    );
    const cleanTarget = assertValidString(
      updates.targetBcs,
      'Target BCS',
      2,
      FIELD_LIMITS.targetBcsMaxBytes
    );
    const cleanMinutes = clampInt(
      updates.dailyGoalMinutes,
      FIELD_LIMITS.dailyGoalMin,
      FIELD_LIMITS.dailyGoalMax
    );
    const cleanExamDate = truncateUtf8(updates.examDate, FIELD_LIMITS.examDateMaxBytes);

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: cleanName,
        targetBcs: cleanTarget,
        dailyGoalMinutes: cleanMinutes,
        examDate: cleanExamDate,
        updatedAt: serverTimestamp(),
      });
      await syncMongoAction('upsertProfile', {
        displayName: cleanName,
        targetBcs: cleanTarget,
        dailyGoalMinutes: cleanMinutes,
        examDate: cleanExamDate,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, profilePath);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        accessStatus,
        signupRequest,
        authLoading,
        profileReady,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
        refreshAccessStatus,
        updateProfileSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
