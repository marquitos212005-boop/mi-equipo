// firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 👇 Aquí pega los datos que te da Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCZcSkjO8uhwd33QxIBZjQmGL7tBdGpu4Y",
  authDomain: "gestionequiposjp-b0af7.firebaseapp.com",
  projectId: "gestionequiposjp-b0af7",
  storageBucket: "gestionequiposjp-b0af7.firebasestorage.app",
  messagingSenderId: "894523308248",
  appId: "1:894523308248:web:7f29cd9496c4c364aeffad",
  measurementId: "G-VXT6055ETF"
};

// Evita inicializar Firebase más de una vez
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Exportamos la base de datos para usarla en otras páginas
export const db = getFirestore(app);
