import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  type Auth,
} from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim(),
  authDomain: (
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined
  )?.trim(),
  projectId: (
    import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined
  )?.trim(),
  storageBucket: (
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined
  )?.trim(),
  messagingSenderId: (
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined
  )?.trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim(),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const firebaseApp: FirebaseApp | null = isFirebaseConfigured
  ? getApps().length > 0
    ? getApps()[0]!
    : initializeApp(firebaseConfig)
  : null;

export const firebaseAuth: Auth | null = firebaseApp
  ? getAuth(firebaseApp)
  : null;

export const firestoreDb: Firestore | null = firebaseApp
  ? getFirestore(firebaseApp)
  : null;

export const googleAuthProvider: GoogleAuthProvider | null = firebaseAuth
  ? (() => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      return provider;
    })()
  : null;
