import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAvbJu6gly1CSNkMXApDZFZnyoB2_Bx91I",
  authDomain: "crud-app-37326.firebaseapp.com",
  projectId: "crud-app-37326",
  storageBucket: "crud-app-37326.firebasestorage.app",
  messagingSenderId: "423218452486",
  appId: "1:423218452486:web:558a43cef305fb862ccb87"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
