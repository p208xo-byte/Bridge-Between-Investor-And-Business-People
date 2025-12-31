import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAEWkIBt-EDlHfd5wNS-om9oGx6p4Zopbs",
  authDomain: "investor-and-bp-bridge.firebaseapp.com",
  projectId: "investor-and-bp-bridge",
  storageBucket: "investor-and-bp-bridge.firebasestorage.app",
  messagingSenderId: "760538772380",
  appId: "1:760538772380:web:b96607436efbb27abd0e59"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;