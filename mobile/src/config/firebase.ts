import Constants from 'expo-constants';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, Auth } from 'firebase/auth';
import { getReactNativePersistence } from '@firebase/auth/dist/rn/index.js';
import { getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const extra = Constants.expoConfig?.extra ?? (Constants as { manifest?: { extra?: Record<string, string> } }).manifest?.extra ?? {};

// Expo injects EXPO_PUBLIC_* env vars at build time via app config or .env
function env(key: string): string | undefined {
  return (extra[key] as string | undefined) ?? process.env[key];
}

const firebaseConfig = {
  apiKey: env('EXPO_PUBLIC_FIREBASE_API_KEY') ?? '',
  authDomain: env('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN') ?? '',
  projectId: env('EXPO_PUBLIC_FIREBASE_PROJECT_ID') ?? '',
  storageBucket: env('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET') ?? '',
  messagingSenderId: env('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID') ?? '',
  appId: env('EXPO_PUBLIC_FIREBASE_APP_ID') ?? '',
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

export function getFirebaseApp(): FirebaseApp {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
    db = getFirestore(app);
  } else {
    app = getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  getFirebaseApp();
  return auth;
}

export function getFirebaseDb(): Firestore {
  getFirebaseApp();
  return db;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

export function getGoogleWebClientId(): string {
  return env('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID') ?? '';
}

export function getFacebookAppId(): string {
  return env('EXPO_PUBLIC_FACEBOOK_APP_ID') ?? '';
}

export function getSentimentApiUrl(): string | undefined {
  return env('EXPO_PUBLIC_SENTIMENT_API_URL');
}
