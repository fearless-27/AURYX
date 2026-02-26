import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, TwitterAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyAtXlPa-o0GKDySZbHRw4IaAznL_rrvqoo",
    authDomain: "gobi-f9fff.firebaseapp.com",
    projectId: "gobi-f9fff",
    storageBucket: "gobi-f9fff.firebasestorage.app",
    messagingSenderId: "347621868470",
    appId: "1:347621868470:web:28a23028fa947c0febb717",
    measurementId: "G-Z5PNBRY44W"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

// Social Auth Providers
export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
export const twitterProvider = new TwitterAuthProvider();

export default app;
