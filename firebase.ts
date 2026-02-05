
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCG4hH-JKtcIwzr_GbX5xDom20-H8S5iq8",
  authDomain: "quantummiles.firebaseapp.com",
  projectId: "quantummiles",
  storageBucket: "quantummiles.firebasestorage.app",
  messagingSenderId: "3411459875",
  appId: "1:3411459875:web:a98393c0a6df14510d5696",
  measurementId: "G-MH7EC6257H"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
