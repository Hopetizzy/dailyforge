importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyC1ewgSgQkX2bXnBNJDp_oPx5YcDrX_wLs",
  authDomain: "dailyforge-189c1.firebaseapp.com",
  projectId: "dailyforge-189c1",
  storageBucket: "dailyforge-189c1.firebasestorage.app",
  messagingSenderId: "165546622739",
  appId: "1:165546622739:web:bb6c9e5725cad4753fa4e6",
  measurementId: "G-VQERPM2F13"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification?.title || 'DailyForge';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new message.',
    icon: '/icon.png?v=2'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
