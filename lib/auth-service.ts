import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from './firebase-config';
import type { Hall } from '@/types';

export type UserRole = 'user' | 'vendor';

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface FirestoreUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: number;
}

/**
 * Auth service for Firebase authentication and user management
 */
export const AuthService = {
  /**
   * Sign up a new user with email, password, name, and role
   */
  async signup(
    email: string,
    password: string,
    name: string,
    role: UserRole
  ): Promise<AuthUser> {
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Store additional user data in Firestore
      const userDoc: FirestoreUser = {
        uid: user.uid,
        email: user.email || '',
        name,
        role,
        createdAt: Date.now(),
      };

      await setDoc(doc(db, 'users', user.uid), userDoc);

      return {
        uid: user.uid,
        email: user.email || '',
        name,
        role,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  },

  /**
   * Sign in with email and password
   */
  async login(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        throw new Error('User data not found');
      }

      const userData = userDoc.data() as FirestoreUser;
      return {
        uid: user.uid,
        email: userData.email,
        name: userData.name,
        role: userData.role,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  },

  /**
   * Sign out the current user
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  },

  /**
   * Get current user from Firestore
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return null;

    try {
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!userDoc.exists()) return null;

      const userData = userDoc.data() as FirestoreUser;
      return {
        uid: userData.uid,
        email: userData.email,
        name: userData.name,
        role: userData.role,
      };
    } catch (error) {
      console.error('Error fetching current user:', error);
      return null;
    }
  },

  /**
   * Subscribe to auth state changes
   */
  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    return onAuthStateChanged(auth, async firebaseUser => {
      if (!firebaseUser) {
        callback(null);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data() as FirestoreUser;
          callback({
            uid: userData.uid,
            email: userData.email,
            name: userData.name,
            role: userData.role,
          });
        } else {
          callback(null);
        }
      } catch (error) {
        console.error('Error in auth state change:', error);
        callback(null);
      }
    });
  },

  /**
   * Add a new hall (vendor only)
   */
  async addHall(vendorId: string, hallData: Omit<Hall, 'id'>): Promise<string> {
    try {
      const hallsRef = collection(db, 'halls');
      const newHallRef = doc(hallsRef);

      const hallWithVendor = {
        ...hallData,
        vendorId,
        createdAt: Date.now(),
      };

      await setDoc(newHallRef, hallWithVendor);
      return newHallRef.id;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to add hall');
    }
  },

  /**
   * Get halls by vendor ID
   */
  async getVendorHalls(vendorId: string): Promise<(Hall & { firestoreId: string })[]> {
    try {
      const q = query(collection(db, 'halls'), where('vendorId', '==', vendorId));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        ...(doc.data() as Hall),
        firestoreId: doc.id,
      }));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch vendor halls');
    }
  },

  /**
   * Get all halls from Firestore
   */
  async getAllHalls(): Promise<(Hall & { firestoreId: string })[]> {
    try {
      const snapshot = await getDocs(collection(db, 'halls'));
      return snapshot.docs.map(doc => ({
        ...(doc.data() as Hall),
        firestoreId: doc.id,
      }));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch halls');
    }
  },
};
