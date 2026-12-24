import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  browserLocalPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  documentId,
  getDocFromServer,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { UserProfile, UserRole } from '../../types';

export type AuthStatus =
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'access_denied';

// TEMPORARY DIAGNOSTIC — remove after resolving owner profile lookup issue.
export interface ProfileDiagnostic {
  snapshotExists: boolean | null;
  snapshotRefPath: string | null;
  fromCache: boolean | null;
  hasData: boolean | null;
  roleType: string | null;
  isRoleAdmin: boolean | null;
  errorCode: string | null;
  collectionQuerySucceeded: boolean | null;
  collectionDocCount: number | null;
  collectionExactUidMatch: boolean | null;
  collectionMatchIsAdmin: boolean | null;
  sameFirestoreInstance: boolean | null;
  collectionErrorCode: string | null;
  docIdQuerySucceeded: boolean | null;
  docIdQueryDocCount: number | null;
  docIdQueryMatchFound: boolean | null;
  docIdQueryMatchIsAdmin: boolean | null;
  docIdQueryErrorCode: string | null;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  authStatus: AuthStatus;
  loading: boolean;
  accessDeniedReason: string | null;
  projectId: string | null;
  diagnostic: ProfileDiagnostic | null;
  signIn: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function redactSnapshotPath(path: string, uid: string): string {
  if (!path) return 'Unavailable';
  const segments = path.split('/');
  if (segments.length >= 2) {
    return segments
      .map((seg, idx) => (seg === uid || idx === 1 ? '[redacted-uid]' : seg))
      .join('/');
  }
  return path.replaceAll(uid, '[redacted-uid]');
}

const VALID_ROLES: readonly UserRole[] = ['admin', 'client'];

function isValidRole(value: unknown): value is UserRole {
  return typeof value === 'string' && VALID_ROLES.includes(value as UserRole);
}

function getStringField(
  data: Record<string, unknown>,
  keys: string[]
): string | undefined {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email address or password. Please verify your credentials and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact Black Star VA support.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Please wait a few minutes or reset your password.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/missing-email':
      return 'Please enter your email address.';
    default:
      return 'Unable to complete authentication. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [accessDeniedReason, setAccessDeniedReason] = useState<string | null>(
    null
  );
  const [diagnostic, setDiagnostic] = useState<ProfileDiagnostic | null>(null);

  const loadUserProfile = useCallback(async (firebaseUser: User) => {
    setAuthStatus('loading');
    setAccessDeniedReason(null);
    setDiagnostic(null);

    try {
      const profileRef = doc(db, 'users', firebaseUser.uid);
      const snapshot = await getDocFromServer(profileRef);
      const exists = snapshot.exists();
      const rawData = snapshot.data();
      const hasData = rawData !== undefined && rawData !== null;
      const roleValue =
        hasData && typeof rawData === 'object'
          ? (rawData as Record<string, unknown>).role
          : undefined;

      // TEMPORARY DIAGNOSTIC — run users collection query only when direct lookup reports missing.
      let collectionQuerySucceeded: boolean | null = null;
      let collectionDocCount: number | null = null;
      let collectionExactUidMatch: boolean | null = null;
      let collectionMatchIsAdmin: boolean | null = null;
      let sameFirestoreInstance: boolean | null = null;
      let collectionErrorCode: string | null = null;

      // TEMPORARY DIAGNOSTIC — second check using where(documentId(), '==', firebaseUser.uid).
      let docIdQuerySucceeded: boolean | null = null;
      let docIdQueryDocCount: number | null = null;
      let docIdQueryMatchFound: boolean | null = null;
      let docIdQueryMatchIsAdmin: boolean | null = null;
      let docIdQueryErrorCode: string | null = null;

      if (!exists) {
        const usersCollectionRef = collection(db, 'users');
        sameFirestoreInstance =
          usersCollectionRef.firestore === profileRef.firestore &&
          usersCollectionRef.firestore.app.name ===
            profileRef.firestore.app.name &&
          usersCollectionRef.firestore.app.options.projectId ===
            profileRef.firestore.app.options.projectId;

        try {
          const querySnapshot = await getDocs(usersCollectionRef);
          collectionQuerySucceeded = true;
          collectionDocCount = querySnapshot.size;

          const matchingDoc = querySnapshot.docs.find(
            (docSnap) => docSnap.id === firebaseUser.uid
          );
          collectionExactUidMatch = Boolean(matchingDoc);

          if (matchingDoc) {
            const matchData = matchingDoc.data() as Record<string, unknown>;
            collectionMatchIsAdmin = matchData.role === 'admin';
          } else {
            collectionMatchIsAdmin = false;
          }
        } catch (queryError) {
          collectionQuerySucceeded = false;
          collectionDocCount = null;
          collectionExactUidMatch = null;
          collectionMatchIsAdmin = null;
          collectionErrorCode =
            typeof queryError === 'object' &&
            queryError !== null &&
            'code' in queryError
              ? String((queryError as { code?: unknown }).code)
              : 'unknown';
        }

        try {
          const userQuery = query(
            collection(db, 'users'),
            where(documentId(), '==', firebaseUser.uid)
          );

          const userQuerySnapshot = await getDocs(userQuery);
          docIdQuerySucceeded = true;
          docIdQueryDocCount = userQuerySnapshot.size;

          const matchingDoc = userQuerySnapshot.docs[0];
          docIdQueryMatchFound = Boolean(matchingDoc);
          if (matchingDoc) {
            const matchData = matchingDoc.data() as Record<string, unknown>;
            docIdQueryMatchIsAdmin = matchData.role === 'admin';
          } else {
            docIdQueryMatchIsAdmin = false;
          }
        } catch (docIdError) {
          docIdQuerySucceeded = false;
          docIdQueryDocCount = null;
          docIdQueryMatchFound = null;
          docIdQueryMatchIsAdmin = null;
          docIdQueryErrorCode =
            typeof docIdError === 'object' &&
            docIdError !== null &&
            'code' in docIdError
              ? String((docIdError as { code?: unknown }).code)
              : 'unknown';
        }
      }

      setDiagnostic({
        snapshotExists: exists,
        snapshotRefPath: redactSnapshotPath(snapshot.ref.path, firebaseUser.uid),
        fromCache: snapshot.metadata.fromCache,
        hasData,
        roleType: typeof roleValue,
        isRoleAdmin: roleValue === 'admin',
        errorCode: null,
        collectionQuerySucceeded,
        collectionDocCount,
        collectionExactUidMatch,
        collectionMatchIsAdmin,
        sameFirestoreInstance,
        collectionErrorCode,
        docIdQuerySucceeded,
        docIdQueryDocCount,
        docIdQueryMatchFound,
        docIdQueryMatchIsAdmin,
        docIdQueryErrorCode,
      });

      if (!exists) {
        setProfile(null);
        setAuthStatus('access_denied');
        setAccessDeniedReason(
          'Your account is signed in, but no portal profile was found under users/{uid}. Portal access is invitation-only—please contact Black Star VA.'
        );
        return;
      }

      if (!rawData || typeof rawData !== 'object') {
        setProfile(null);
        setAuthStatus('access_denied');
        setAccessDeniedReason(
          'Your portal profile document is invalid. Please contact Black Star VA.'
        );
        return;
      }

      const data = rawData as Record<string, unknown>;

      if (!isValidRole(roleValue)) {
        setProfile(null);
        setAuthStatus('access_denied');
        setAccessDeniedReason(
          'Your portal profile does not have a supported role ("admin" or "client"). Access has been denied.'
        );
        return;
      }

      setProfile({
        uid: firebaseUser.uid,
        role: roleValue,
        email: getStringField(data, ['email']) ?? firebaseUser.email ?? undefined,
        displayName:
          getStringField(data, ['displayName', 'fullName', 'name']) ??
          firebaseUser.displayName ??
          undefined,
        companyName: getStringField(data, ['companyName', 'company']),
        clientId: getStringField(data, ['clientId']),
      });
      setAccessDeniedReason(null);
      setAuthStatus('authenticated');
    } catch (error) {
      setProfile(null);
      setAuthStatus('access_denied');

      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';

      setDiagnostic({
        snapshotExists: null,
        snapshotRefPath: null,
        fromCache: null,
        hasData: null,
        roleType: null,
        isRoleAdmin: null,
        errorCode: code || 'unknown',
        collectionQuerySucceeded: null,
        collectionDocCount: null,
        collectionExactUidMatch: null,
        collectionMatchIsAdmin: null,
        sameFirestoreInstance: null,
        collectionErrorCode: null,
        docIdQuerySucceeded: null,
        docIdQueryDocCount: null,
        docIdQueryMatchFound: null,
        docIdQueryMatchIsAdmin: null,
        docIdQueryErrorCode: null,
      });

      if (code === 'permission-denied') {
        setAccessDeniedReason(
          'Permission denied while verifying your portal profile. Please confirm your account is authorized in Firestore.'
        );
      } else {
        setAccessDeniedReason(
          'Unable to verify your portal profile right now. Please check your connection and try again.'
        );
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    setPersistence(auth, browserLocalPersistence).catch(() => {
      // Fall back to Firebase Auth default persistence if browser storage is restricted.
    });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;

      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setAccessDeniedReason(null);
        setDiagnostic(null);
        setAuthStatus('unauthenticated');
        return;
      }

      await loadUserProfile(firebaseUser);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadUserProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      throw new Error('Please enter both your email address and password.');
    }

    await setPersistence(auth, browserLocalPersistence);
    await signInWithEmailAndPassword(auth, trimmedEmail, password);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      throw new Error('Please enter your email address first.');
    }

    await sendPasswordResetEmail(auth, trimmedEmail);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setAccessDeniedReason(null);
    setDiagnostic(null);
    setAuthStatus('unauthenticated');
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setAccessDeniedReason(null);
      setDiagnostic(null);
      setAuthStatus('unauthenticated');
      return;
    }

    await loadUserProfile(auth.currentUser);
  }, [loadUserProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      authStatus,
      loading: authStatus === 'loading',
      accessDeniedReason,
      projectId: db.app.options.projectId ?? null,
      diagnostic,
      signIn,
      sendPasswordReset,
      logout,
      refreshProfile,
    }),
    [
      user,
      profile,
      authStatus,
      accessDeniedReason,
      diagnostic,
      signIn,
      sendPasswordReset,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
