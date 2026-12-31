'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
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
import { submitSignupRequest } from '@/src/lib/bcsStore';
import { syncMongoAction } from '@/src/lib/mongoSync';
import {
  assertValidGmail,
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
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  signUpWithPassword: (input: {
    email: string;
    password: string;
    displayName: string;
    targetBcs: string;
    note?: string;
  }) => Promise<{ email: string; verificationSent: boolean }>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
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

function formatAuthGateFirestoreError(error: unknown, path: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  console.error(`[Auth Firestore Error @ ${path}]`, raw);
  const lower = raw.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Permission check failed while verifying workspace access. Please sign out and try again, or contact the workspace admin.';
  }
  if (lower.includes('unavailable') || lower.includes('offline') || lower.includes('network')) {
    return 'Network error while verifying workspace access. Check your connection and retry.';
  }
  return 'Could not verify workspace access right now. Please retry.';
}

function mapFirebaseAuthError(error: unknown, fallback: string): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect Gmail address or password. If you signed up with Google, click "Continue with Google" or reset your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid @gmail.com address.';
    case 'auth/email-already-in-use':
      return 'An account with this Gmail already exists. Sign in with your password or Google, or use Forgot password.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Please enable it under Authentication → Sign-in method, or use Google Sign-In.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication service. Please check your connection and retry.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the workspace administrator.';
    default:
      return error instanceof Error && error.message ? error.message : fallback;
  }
}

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
  const authGenerationRef = useRef(0);
  const attachingUidRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const teardownProfileListener = useCallback(() => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
    attachingUidRef.current = null;
    setProfile(null);
    setProfileReady(false);
  }, []);

  const attachApprovedProfile = useCallback(
    async (firebaseUser: User, fallbackTargetBcs = '47th BCS', generation?: number) => {
      const targetGen = generation ?? authGenerationRef.current;
      if (targetGen !== authGenerationRef.current) return;
      if (profileUnsubRef.current || attachingUidRef.current === firebaseUser.uid) {
        return;
      }

      attachingUidRef.current = firebaseUser.uid;
      const profilePath = `users/${firebaseUser.uid}`;
      const profileRef = doc(db, 'users', firebaseUser.uid);
      const fallbackName =
        truncateUtf8(
          firebaseUser.displayName || 'BCS Aspirant',
          FIELD_LIMITS.displayNameMaxBytes
        ) || 'BCS Aspirant';
      const cleanTarget = fallbackTargetBcs || '47th BCS';

      try {
        const snapshot = await getDoc(profileRef);
        if (targetGen !== authGenerationRef.current) return;

        if (!snapshot.exists()) {
          await setDoc(profileRef, {
            uid: firebaseUser.uid,
            displayName: fallbackName,
            targetBcs: cleanTarget,
            dailyGoalMinutes: 240,
            examDate: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (targetGen !== authGenerationRef.current) return;
          void syncMongoAction('upsertProfile', {
            displayName: fallbackName,
            targetBcs: cleanTarget,
            dailyGoalMinutes: 240,
            examDate: '',
          });
        }

        if (targetGen !== authGenerationRef.current) return;
        if (profileUnsubRef.current) {
          profileUnsubRef.current();
        }
        profileUnsubRef.current = onSnapshot(
          profileRef,
          (docSnap) => {
            if (targetGen !== authGenerationRef.current) return;
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfileRecord);
            } else {
              setProfile({
                uid: firebaseUser.uid,
                displayName: fallbackName,
                targetBcs: cleanTarget,
                dailyGoalMinutes: 240,
                examDate: '',
                createdAt: null,
                updatedAt: null,
              });
            }
            setAuthError(null);
            setProfileReady(true);
            setAuthLoading(false);
          },
          (error) => {
            if (targetGen !== authGenerationRef.current) return;
            setProfileReady(false);
            setAuthLoading(false);
            setAuthError(formatAuthGateFirestoreError(error, profilePath));
          }
        );
      } catch (error) {
        if (targetGen !== authGenerationRef.current) return;
        setAuthLoading(false);
        setProfileReady(false);
        setAuthError(formatAuthGateFirestoreError(error, profilePath));
      } finally {
        if (attachingUidRef.current === firebaseUser.uid) {
          attachingUidRef.current = null;
        }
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
      const generation = ++authGenerationRef.current;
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
      const validGmail = isValidGmailAddress(email);

      if (!validGmail) {
        setIsAdmin(false);
        setAccessStatus('not_gmail');
        setAuthLoading(false);
        return;
      }

      if (!firebaseUser.emailVerified) {
        setIsAdmin(false);
        setAccessStatus('unverified_email');
        setAuthLoading(false);
        return;
      }

      const adminUser = isAdminEmail(email);
      setIsAdmin(adminUser);

      if (adminUser) {
        setAccessStatus('approved');
        await attachApprovedProfile(firebaseUser, '47th BCS', generation);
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
        if (generation !== authGenerationRef.current) return;
        if (!approvedChecked) return;
        if (approvedExists) {
          setAccessStatus('approved');
          await attachApprovedProfile(
            firebaseUser,
            requestSnapshotData?.targetBcs || '47th BCS',
            generation
          );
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
          if (generation !== authGenerationRef.current) return;
          approvedChecked = true;
          approvedExists =
            docSnap.exists() && docSnap.data()?.status === 'approved';
          void syncGateState();
        },
        (error) => {
          if (generation !== authGenerationRef.current) return;
          approvedChecked = true;
          approvedExists = false;
          setAuthError(formatAuthGateFirestoreError(error, approvedPath));
          if (requestChecked) {
            setAccessStatus(
              requestSnapshotData
                ? requestSnapshotData.status === 'declined'
                  ? 'declined'
                  : 'pending'
                : 'unregistered'
            );
          } else {
            setAccessStatus('unregistered');
          }
          setAuthLoading(false);
        }
      );

      unsubRequest = onSnapshot(
        requestRef,
        (docSnap) => {
          if (generation !== authGenerationRef.current) return;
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
          if (generation !== authGenerationRef.current) return;
          requestChecked = true;
          requestSnapshotData = null;
          setSignupRequest(null);
          if (!approvedExists) {
            setAuthError(formatAuthGateFirestoreError(error, requestPath));
            setAccessStatus('unregistered');
            setAuthLoading(false);
          }
        }
      );
    });

    return () => {
      authGenerationRef.current += 1;
      cleanupAccessListeners();
      teardownProfileListener();
      unsubscribeAuth();
    };
  }, [attachApprovedProfile, teardownProfileListener]);

  const signInWithGoogle = async (): Promise<boolean> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = normalizeEmail(cred.user.email || '');
      if (!isValidGmailAddress(email)) {
        await signOut(auth);
        setAuthError('Only @gmail.com Google accounts are accepted.');
        return false;
      }
      return true;
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      const message =
        error instanceof Error ? error.message : 'Could not sign in with Google.';

      if (code === 'auth/popup-blocked' || message.includes('popup-blocked')) {
        setAuthError(
          'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
        );
      } else if (
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/popup-closed-by-user' ||
        message.includes('popup-closed-by-user') ||
        message.includes('cancelled-popup-request')
      ) {
        // User intentionally closed or superseded the popup; keep screen clean.
      } else if (
        code === 'auth/network-request-failed' ||
        message.includes('network-request-failed')
      ) {
        setAuthError('Network error while connecting to Google Sign-In. Please retry.');
      } else {
        setAuthError('Sign-in did not complete. Please allow popups and try again.');
      }
      return false;
    } finally {
      setSigningIn(false);
    }
  };

  const signInWithPassword = async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    let cleanEmail: string;
    try {
      cleanEmail = assertValidGmail(email);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Only @gmail.com addresses are accepted.');
      return false;
    }
    if (!password) {
      setAuthError('Please enter your password.');
      return false;
    }

    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error, 'Could not sign in with email and password.'));
      return false;
    } finally {
      setSigningIn(false);
    }
  };

  const signUpWithPassword = async (input: {
    email: string;
    password: string;
    displayName: string;
    targetBcs: string;
    note?: string;
  }): Promise<{ email: string; verificationSent: boolean }> => {
    setAuthError(null);
    const cleanEmail = assertValidGmail(input.email);
    const cleanName = assertValidString(
      input.displayName,
      'Full name',
      FIELD_LIMITS.signupNameMinBytes,
      FIELD_LIMITS.signupNameMaxBytes
    );
    if (input.password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    setSigningIn(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, input.password);
      try {
        await updateProfile(cred.user, { displayName: cleanName });
      } catch {
        // Display name is also saved in signupRequests
      }

      try {
        await submitSignupRequest({
          email: cleanEmail,
          displayName: cleanName,
          targetBcs: input.targetBcs,
          note: input.note || '',
        });
      } catch (reqErr) {
        const msg = reqErr instanceof Error ? reqErr.message : '';
        // If a pending request already exists from earlier, keep going smoothly.
        if (!msg.includes('Missing or insufficient permissions') && !msg.includes('already-exists')) {
          throw reqErr;
        }
      }

      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user);
        verificationSent = true;
      } catch {
        // User can resend from the verification screen
      }

      return { email: cleanEmail, verificationSent };
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error, 'Could not complete sign-up right now.'));
    } finally {
      setSigningIn(false);
    }
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    const cleanEmail = assertValidGmail(email);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error, 'Could not send password reset email.'));
    }
  };

  const resendVerificationEmail = async (): Promise<void> => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Please sign in first to resend your verification email.');
    }
    try {
      await sendEmailVerification(current);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error, 'Could not resend verification email.'));
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const refreshAccessStatus = async () => {
    const activeUser = auth.currentUser || user;
    if (!activeUser) return;
    setAuthError(null);

    try {
      await activeUser.reload();
      await activeUser.getIdToken(true);
    } catch {
      // Proceed with cached user state if offline
    }

    const email = normalizeEmail(activeUser.email || '');
    if (!isValidGmailAddress(email)) {
      setAccessStatus('not_gmail');
      return;
    }

    if (!activeUser.emailVerified) {
      setAccessStatus('unverified_email');
      return;
    }

    if (isAdminEmail(email)) {
      setIsAdmin(true);
      setAccessStatus('approved');
      await attachApprovedProfile(activeUser);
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
        await attachApprovedProfile(activeUser);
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
      setAuthError(formatAuthGateFirestoreError(error, `approvedUsers/${emailDocId}`));
    }
  };

  const updateProfileSettings = async (updates: {
    displayName: string;
    targetBcs: string;
    dailyGoalMinutes: number;
    examDate: string;
  }) => {
    if (!user || accessStatus !== 'approved') {
      throw new Error('An approved signed-in session is required to update profile settings.');
    }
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
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, profilePath);
    }

    await syncMongoAction('upsertProfile', {
      displayName: cleanName,
      targetBcs: cleanTarget,
      dailyGoalMinutes: cleanMinutes,
      examDate: cleanExamDate,
    });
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
        clearAuthError,
        signInWithGoogle,
        signInWithPassword,
        signUpWithPassword,
        sendPasswordReset,
        resendVerificationEmail,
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
