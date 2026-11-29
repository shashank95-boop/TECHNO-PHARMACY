import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut as firebaseSignOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  BOOTSTRAP_ADMIN_EMAIL,
  handleFirestoreError,
  OperationType,
} from '../config/firebaseConfig';
import type { UserProfile, RiderProfile } from '../types/pharmacy';
import { VALIDATION_LIMITS } from '../types/pharmacy';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  riderProfile: RiderProfile | null;
  loading: boolean;
  authReady: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  isRider: boolean;
  needsProfileCompletion: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  sendPhoneOtp: (phoneNumber: string, recaptchaContainerId: string) => Promise<ConfirmationResult>;
  saveUserProfile: (data: {
    fullName: string;
    email: string;
    phone: string;
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
  }) => Promise<void>;
  registerAsRider: (data: {
    fullName: string;
    phone: string;
    vehicleNumber: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [riderProfile, setRiderProfile] = useState<RiderProfile | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  const isVerified = Boolean(user && (user.emailVerified || user.phoneNumber));
  const isAdmin = Boolean(
    user &&
      ((user.email === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified) || isAdminDoc)
  );
  const isRider = Boolean(riderProfile?.isActive);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubRider: (() => void) | null = null;
    let unsubAdmin: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubProfile) unsubProfile();
      if (unsubRider) unsubRider();
      if (unsubAdmin) unsubAdmin();

      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setProfile(null);
        setRiderProfile(null);
        setIsAdminDoc(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      const userPath = `users/${firebaseUser.uid}`;
      unsubProfile = onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          } else {
            setProfile(null);
          }
          setLoading(false);
        },
        (error) => {
          setLoading(false);
          handleFirestoreError(error, OperationType.GET, userPath);
        }
      );

      unsubRider = onSnapshot(
        doc(db, 'riders', firebaseUser.uid),
        (snap) => {
          if (snap.exists()) {
            setRiderProfile(snap.data() as RiderProfile);
          } else {
            setRiderProfile(null);
          }
        },
        () => {
          setRiderProfile(null);
        }
      );

      unsubAdmin = onSnapshot(
        doc(db, 'admins', firebaseUser.uid),
        (snap) => {
          setIsAdminDoc(snap.exists());
        },
        () => {
          setIsAdminDoc(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
      if (unsubRider) unsubRider();
      if (unsubAdmin) unsubAdmin();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await sendEmailVerification(cred.user);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('No active user session.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshAuthUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setUser({ ...refreshed } as User);
    return Boolean(refreshed.emailVerified || refreshed.phoneNumber);
  }, []);

  const sendPhoneOtp = useCallback(
    async (phoneNumber: string, recaptchaContainerId: string): Promise<ConfirmationResult> => {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch {
          // ignore stale verifier clear error
        }
      }
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
        size: 'normal',
      });
      window.recaptchaVerifier = verifier;
      return signInWithPhoneNumber(auth, phoneNumber.trim(), verifier);
    },
    []
  );

  const saveUserProfile = useCallback(
    async (data: {
      fullName: string;
      email: string;
      phone: string;
      addressLine: string;
      city: string;
      state: string;
      pincode: string;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('You must be signed in.');

      const fullName = data.fullName.trim().slice(0, VALIDATION_LIMITS.NAME_MAX);
      const email = data.email.trim().slice(0, 254);
      const phone = data.phone.trim().slice(0, VALIDATION_LIMITS.PHONE_MAX);
      const addressLine = data.addressLine.trim().slice(0, VALIDATION_LIMITS.ADDRESS_MAX);
      const city = data.city.trim().slice(0, VALIDATION_LIMITS.CITY_STATE_MAX);
      const state = data.state.trim().slice(0, VALIDATION_LIMITS.CITY_STATE_MAX);
      const pincode = data.pincode.trim().slice(0, VALIDATION_LIMITS.PINCODE_MAX);

      if (fullName.length < VALIDATION_LIMITS.NAME_MIN) {
        throw new Error('Full name must be at least 2 characters.');
      }
      if (phone.length < VALIDATION_LIMITS.PHONE_MIN) {
        throw new Error('Enter a valid phone number (minimum 8 digits).');
      }
      if (addressLine.length < VALIDATION_LIMITS.ADDRESS_MIN) {
        throw new Error('Delivery address must be at least 5 characters.');
      }
      if (!VALIDATION_LIMITS.PINCODE_PATTERN.test(pincode)) {
        throw new Error('Pincode must be 5 to 10 numeric digits.');
      }

      const ref = doc(db, 'users', currentUser.uid);
      const path = `users/${currentUser.uid}`;
      try {
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await setDoc(
            ref,
            {
              uid: currentUser.uid,
              fullName,
              email,
              phone,
              addressLine,
              city,
              state,
              pincode,
              role: (existingSnap.data() as UserProfile).role || 'customer',
              profileComplete: true,
              createdAt: (existingSnap.data() as UserProfile).createdAt,
              updatedAt: serverTimestamp(),
            },
            { merge: false }
          );
        } else {
          await setDoc(ref, {
            uid: currentUser.uid,
            fullName,
            email,
            phone,
            addressLine,
            city,
            state,
            pincode,
            role: isAdmin ? 'admin' : 'customer',
            profileComplete: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin]
  );

  const registerAsRider = useCallback(
    async (data: { fullName: string; phone: string; vehicleNumber: string }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('You must be signed in.');

      const fullName = data.fullName.trim().slice(0, 100);
      const phone = data.phone.trim().slice(0, 20);
      const vehicleNumber = data.vehicleNumber.trim().toUpperCase().slice(0, 24);

      if (fullName.length < 2 || phone.length < 8 || vehicleNumber.length < 4) {
        throw new Error('Provide valid rider name, phone number, and vehicle registration.');
      }

      const riderRef = doc(db, 'riders', currentUser.uid);
      const riderPath = `riders/${currentUser.uid}`;
      try {
        const snap = await getDoc(riderRef);
        if (snap.exists()) {
          await setDoc(riderRef, {
            uid: currentUser.uid,
            fullName,
            phone,
            vehicleNumber,
            isActive: true,
            createdAt: snap.data().createdAt,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(riderRef, {
            uid: currentUser.uid,
            fullName,
            phone,
            vehicleNumber,
            isActive: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, riderPath);
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const needsProfileCompletion = Boolean(user && isVerified && !loading && (!profile || !profile.profileComplete));

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        riderProfile,
        loading,
        authReady,
        isVerified,
        isAdmin,
        isRider,
        needsProfileCompletion,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resendVerificationEmail,
        refreshAuthUser,
        sendPhoneOtp,
        saveUserProfile,
        registerAsRider,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
