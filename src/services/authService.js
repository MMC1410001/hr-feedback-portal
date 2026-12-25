import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { verifyUserRole } from './api';

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const roleData = await verifyUserRole(user.email);

    if (!roleData.found_in_db) {
      await firebaseSignOut(auth);
      const error = new Error('Access Restricted');
      error.code = 'auth/access-restricted';
      error.roleData = roleData;
      throw error;
    }

    return { user, roleData };
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};
