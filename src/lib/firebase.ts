// Firebase initialization (server-side singleton)
// Uses the provided client config; Firestore accessed from API routes.
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCb7M708SlLgWB5EDykjZnKZBc0t5MckJg",
  authDomain: "website-sd-2a3bb.firebaseapp.com",
  projectId: "website-sd-2a3bb",
  storageBucket: "website-sd-2a3bb.firebasestorage.app",
  messagingSenderId: "183901207424",
  appId: "1:183901207424:web:9b5d5a36f778d89bd69f65",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// In Node.js, getFirestore uses in-memory cache by default (no IndexedDB needed).
export const firestore: Firestore = getFirestore(app);
