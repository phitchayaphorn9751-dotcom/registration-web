// src/firebase.js
import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAm__LIEUo07L7rjkh-6G9pewgHPgrCKL0",
  authDomain: "registration-app-62356.firebaseapp.com",
  projectId: "registration-app-62356",
  storageBucket: "registration-app-62356.firebasestorage.app",
  messagingSenderId: "749611183273",
  appId: "1:749611183273:web:2163500373c7ff18148db8",
  measurementId: "G-395QPZMZ3P"
};

const app = initializeApp(firebaseConfig);

// ✨ Auto-detect long-polling - เร็วขึ้นมาก!
// ใช้ WebSocket เมื่อ network ปกติ → fallback ไป long-polling เมื่อเจอ proxy
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});