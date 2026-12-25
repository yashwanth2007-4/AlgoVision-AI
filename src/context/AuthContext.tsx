import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  auth,
  ensureFreshVerifiedToken,
  fetchUserProfile,
  googleProvider,
  upsertUserProfile,
  type UserProfileRecord,
} from '../lib/firebase';
import type { Language } from '../types/visualizer';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (params: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<{ needsEmailVerification: boolean }>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  updateUserProfileDetails: (params: {
    displayName: string;
    preferredLanguage: Language;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadOrInitializeVerifiedProfile(targetUser: User): Promise<UserProfileRecord> {
  const fallbackProfile: UserProfileRecord = {
    uid: targetUser.uid,
    displayName: targetUser.displayName || targetUser.email?.split('@')[0] || 'User',
    email: targetUser.email || '',
    preferredLanguage: 'python',
  };

  const tokenReady = await ensureFreshVerifiedToken(targetUser);
  if (!tokenReady) {
    return fallbackProfile;
  }

  try {
    const existing = await fetchUserProfile(targetUser.uid);
    if (existing) {
      return existing;
    }
    await upsertUserProfile(fallbackProfile);
    return fallbackProfile;
  } catch {
    return fallbackProfile;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const syncedProfile = await loadOrInitializeVerifiedProfile(nextUser);
        setProfile(syncedProfile);
      } else if (nextUser) {
        setProfile({
          uid: nextUser.uid,
          displayName: nextUser.displayName || nextUser.email?.split('@')[0] || 'User',
          email: nextUser.email || '',
          preferredLanguage: 'python',
        });
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const refreshVerificationStatus = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    try {
      await current.reload();
      if (current.emailVerified) {
        const tokenReady = await ensureFreshVerifiedToken(current);
        if (tokenReady) {
          const syncedProfile = await loadOrInitializeVerifiedProfile(current);
          setProfile(syncedProfile);
          return true;
        }
      }
      return Boolean(current.emailVerified);
    } catch {
      return Boolean(current.emailVerified);
    }
  };

  useEffect(() => {
    if (!user || user.emailVerified) return;

    let lastCheckedAt = 0;
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      if (now - lastCheckedAt < 3000) return;
      lastCheckedAt = now;
      void refreshVerificationStatus();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [user]);

  const loginWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    if (cred.user.emailVerified) {
      const syncedProfile = await loadOrInitializeVerifiedProfile(cred.user);
      setProfile(syncedProfile);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user.emailVerified) {
      const syncedProfile = await loadOrInitializeVerifiedProfile(cred.user);
      setProfile(syncedProfile);
    }
  };

  const registerWithEmail = async (params: {
    displayName: string;
    email: string;
    password: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    await updateProfile(cred.user, {
      displayName: params.displayName.trim().slice(0, 100),
    });

    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user);
      setProfile({
        uid: cred.user.uid,
        displayName: params.displayName.trim(),
        email: params.email.trim(),
        preferredLanguage: 'python',
      });
      return { needsEmailVerification: true };
    }

    await ensureFreshVerifiedToken(cred.user);
    await upsertUserProfile({
      uid: cred.user.uid,
      displayName: params.displayName,
      email: params.email,
      preferredLanguage: 'python',
    });
    return { needsEmailVerification: false };
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const updateUserProfileDetails = async (params: {
    displayName: string;
    preferredLanguage: Language;
  }) => {
    if (!user) return;
    const cleanName = params.displayName.trim().slice(0, 100) || 'User';
    await updateProfile(user, { displayName: cleanName });

    const nextProfile: UserProfileRecord = {
      uid: user.uid,
      displayName: cleanName,
      email: profile?.email || user.email || '',
      preferredLanguage: params.preferredLanguage,
    };
    setProfile(nextProfile);
    if (user.emailVerified) {
      const tokenReady = await ensureFreshVerifiedToken(user);
      if (tokenReady) {
        await upsertUserProfile(nextProfile);
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resendVerificationEmail,
        refreshVerificationStatus,
        updateUserProfileDetails,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
