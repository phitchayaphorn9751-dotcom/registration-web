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

// บังคับใช้ long-polling เต็มรูปแบบ
// แก้ปัญหา "Unknown SID" / "client is offline" / 400 ที่ Listen stream
// ซึ่งเกิดจาก network/proxy/firewall ตัดการเชื่อมต่อ WebChannel
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  experimentalAutoDetectLongPolling: false,
  useFetchStreams: false,
});