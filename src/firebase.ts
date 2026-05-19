import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyC1ewgSgQkX2bXnBNJDp_oPx5YcDrX_wLs",
  authDomain: "dailyforge-189c1.firebaseapp.com",
  projectId: "dailyforge-189c1",
  storageBucket: "dailyforge-189c1.firebasestorage.app",
  messagingSenderId: "165546622739",
  appId: "1:165546622739:web:bb6c9e5725cad4753fa4e6",
  measurementId: "G-VQERPM2F13"
};

const app = initializeApp(firebaseConfig);
export const messaging = typeof window !== "undefined" ? getMessaging(app) : null;
export const VAPID_KEY = "BDRtVkBxOIwrK0Ob5zaelFmBaF7U8sjGmLqu3A1jAOXKfTBJTUPZQbwXOLHbm1xhHKh19mYr17Wevj-8GiobxYM";
