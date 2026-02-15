import { initializeApp, getAuth, getFirestore, getStorage } from "./firebase-sdk.js";

const firebaseConfig = {
  apiKey: "AIzaSyBoZJEEglJxFjWgqa21ZASyqg4Gwle1rOo",
  authDomain: "hayat-almamoun-admin.firebaseapp.com",
  projectId: "hayat-almamoun-admin",
  storageBucket: "hayat-almamoun-admin.firebasestorage.app",
  messagingSenderId: "266009248119",
  appId: "1:266009248119:web:e5289e6b3b8f16d5cd2172"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
