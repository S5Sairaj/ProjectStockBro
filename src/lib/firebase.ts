import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "studio-5679408953-aefe8",
  appId: "1:499079938792:web:6d17b4f9258967036f7f5d",
  apiKey: "AIzaSyD_d2Jsob6spEdt-EdNI3Q1jIugnyIVPKA",
  authDomain: "studio-5679408953-aefe8.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "499079938792"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
