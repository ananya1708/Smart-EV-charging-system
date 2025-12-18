import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDVBwbXC7NalGqEUbq428mnlgXdLYcEDrA",
  authDomain: "ev-vehicle-c8bbb.firebaseapp.com",
  databaseURL: "https://ev-vehicle-c8bbb-default-rtdb.firebaseio.com",
  projectId: "ev-vehicle-c8bbb",
  storageBucket: "ev-vehicle-c8bbb.firebasestorage.app",
  messagingSenderId: "788526708726",
  appId: "1:788526708726:web:e46afdbe015dc2e59e39d7"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
