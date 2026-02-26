import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID;
  return { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId };
}

export const isFirebaseConfigured = () => {
  const c = getFirebaseConfig();
  return !!(
    c.apiKey != null && String(c.apiKey).trim() !== '' &&
    c.authDomain != null && String(c.authDomain).trim() !== '' &&
    c.projectId != null && String(c.projectId).trim() !== '' &&
    c.appId != null && String(c.appId).trim() !== ''
  );
};

function getRequiredConfig() {
  const c = getFirebaseConfig();
  const apiKey = c.apiKey != null ? String(c.apiKey).trim() : '';
  const authDomain = c.authDomain != null ? String(c.authDomain).trim() : '';
  const projectId = c.projectId != null ? String(c.projectId).trim() : '';
  const appId = c.appId != null ? String(c.appId).trim() : '';
  if (!apiKey || !authDomain || !projectId || !appId) return null;
  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: (c.storageBucket != null && String(c.storageBucket).trim()) || undefined,
    messagingSenderId: (c.messagingSenderId != null && String(c.messagingSenderId).trim()) || undefined,
    appId,
    measurementId: (c.measurementId != null && String(c.measurementId).trim()) || undefined,
  };
}

let app = null;
let authInstance = null;

function getApp() {
  if (app) return app;
  const config = getRequiredConfig();
  if (!config) return null;
  app = initializeApp(config);
  if (config.measurementId) {
    try {
      getAnalytics(app);
    } catch (_) {}
  }
  return app;
}

export function getAuthInstance() {
  if (authInstance) return authInstance;
  const application = getApp();
  if (!application) return null;
  authInstance = getAuth(application);
  return authInstance;
}

const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  const auth = getAuthInstance();
  if (!auth) throw new Error('Firebase is not configured. Check your .env file and restart.');
  return signInWithPopup(auth, googleProvider);
};

export const signOut = () => {
  const auth = getAuthInstance();
  if (auth) return firebaseSignOut(auth);
  return Promise.resolve();
};

// For components that expect auth to exist (e.g. Navbar)
export const auth = new Proxy({}, {
  get(_, prop) {
    return getAuthInstance()?.[prop];
  },
});
