import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let app;
let auth: any;
let googleProvider: any;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} catch (e: unknown) {
  console.warn("Firebase config is invalid. Using mock auth objects for local development.");
  auth = {
    currentUser: null,
    signInWithPopup: () => Promise.resolve({ user: { email: 'test@example.com' } }),
    signInWithEmailAndPassword: () => Promise.resolve({ user: { email: 'test@example.com' } }),
    createUserWithEmailAndPassword: () => Promise.resolve({ user: { email: 'test@example.com' } }),
  };
  googleProvider = {};
}

export { auth, googleProvider };
