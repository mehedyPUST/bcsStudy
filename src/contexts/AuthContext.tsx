'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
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
import {
  assertValidString,
  clampInt,
  FIELD_LIMITS,
  truncateUtf8,
} from '@/src/lib/validation';
import type { UserProfileRecord } from '@/src/types/bcs';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authLoading: boolean;
  profileReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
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
  const [authLoading, setAuthLoading] = useState(true);
  const [profileReady, setProfileReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(firebaseUser);
      setAuthError(null);

      if (!firebaseUser) {
        setProfile(null);
        setProfileReady(false);
        setAuthLoading(false);
        return;
      }

      const profilePath = `users/${firebaseUser.uid}`;
      const profileRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snapshot = await getDoc(profileRef);
        if (!snapshot.exists()) {
          const fallbackName = truncateUtf8(
            firebaseUser.displayName || 'BCS Aspirant',
            FIELD_LIMITS.displayNameMaxBytes
          );
          await setDoc(profileRef, {
            uid: firebaseUser.uid,
            displayName: fallbackName || 'BCS Aspirant',
            targetBcs: '47th BCS',
            dailyGoalMinutes: 240,
            examDate: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        unsubscribeProfile = onSnapshot(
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
        handleFirestoreError(
          error,
          OperationType.WRITE,
          profilePath
        );
      }
    });

    return () => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
      unsubscribeAuth();
    };
  }, []);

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

  const updateProfileSettings = async (updates: {
    displayName: string;
    targetBcs: string;
    dailyGoalMinutes: number;
    examDate: string;
  }) => {
    if (!user) return;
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
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authLoading,
        profileReady,
        authError,
        signingIn,
        signInWithGoogle,
        signOutUser,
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
