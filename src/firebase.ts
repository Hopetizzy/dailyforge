import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "dailyforge-189c1.firebaseapp.com",
  projectId: "dailyforge-189c1",
  storageBucket: "dailyforge-189c1.firebasestorage.app",
  messagingSenderId: "165546622739",
  appId: "1:165546622739:web:bb6c9e5725cad4753fa4e6",
  measurementId: "G-VQERPM2F13"
};

let app: any = null;
let messaging: any = null;

try {
  app = initializeApp(firebaseConfig);
  if (typeof window !== "undefined") {
    messaging = getMessaging(app);
  }
} catch (e) {
  console.error("Firebase could not be initialized:", e);
}

export { app, messaging };
export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || "";
