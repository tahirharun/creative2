// firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAeanZP3PifzD6x65XSwEAomNM6yrcELlg",
  authDomain: "creative2-64bcf.firebaseapp.com",
  projectId: "creative2-64bcf",
  storageBucket: "creative2-64bcf.appspot.com",
  messagingSenderId: "126880818860",
  appId: "1:126880818860:web:fe404ab6a4bcc6d8342109",
  measurementId: "G-EKJ802BERR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

export { auth, db, analytics };
