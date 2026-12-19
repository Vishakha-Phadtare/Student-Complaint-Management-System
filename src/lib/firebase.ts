// Import required Firebase functions
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getAnalytics, isSupported } from "firebase/analytics";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDcBBuyf5tQ0h9SFiMIQWFr3Lbkyoa9IpU",
  authDomain: "studentcomplaint-1.firebaseapp.com",
  databaseURL: "https://studentcomplaint-1-default-rtdb.firebaseio.com",
  projectId: "studentcomplaint-1",
  storageBucket: "studentcomplaint-1.firebasestorage.app",
  messagingSenderId: "750372086579",
  appId: "1:750372086579:web:b89c55e5fe4f0e980b1446",
  measurementId: "G-PW4CRZQGLZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const database = getDatabase(app);

// Analytics (only works in browser)
let analytics: any = null;

if (typeof window !== "undefined") {
  isSupported().then((yes) => {
    if (yes) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };
export default app;