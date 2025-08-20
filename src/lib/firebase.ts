// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCdWvdX-WA8R-x2tr9sashDysB9fsRyME8",
  authDomain: "qpar-oqnd8.firebaseapp.com",
  projectId: "qpar-oqnd8",
  storageBucket: "qpar-oqnd8.firebasestorage.app",
  messagingSenderId: "129979901510",
  appId: "1:129979901510:web:aeb45d36fad38ebff84c47"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
