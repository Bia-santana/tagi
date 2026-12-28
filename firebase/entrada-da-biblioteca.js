// Só as partes do Firebase que o Tagi usa. O comando que gera js/bibliotecas/firebase.js está no README
export { initializeApp } from "firebase/app";
export {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut,
  reauthenticateWithPopup, deleteUser, signInWithCredential, connectAuthEmulator,
} from "firebase/auth";
export {
  getFirestore, doc, deleteDoc, runTransaction, serverTimestamp, connectFirestoreEmulator,
} from "firebase/firestore/lite";
