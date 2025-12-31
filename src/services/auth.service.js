import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import logger from './logger.service';

class AuthService {
  /**
   * Register new user
   */
  async register(email, password, userData) {
    try {
      logger.info('Registration attempt', { email, role: userData.role });
      
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update display name
      await updateProfile(user, {
        displayName: userData.name
      });

      // Store additional user data in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: email,
        name: userData.name,
        role: userData.role,
        phone: userData.phone || '',
        company: userData.company || '',
        bio: userData.bio || '',
        subscriptionPlan: 'basic',
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      logger.logAuthEvent('User Registered', user.uid);
      logger.info('Registration successful', { userId: user.uid });

      return { success: true, user };
    } catch (error) {
      logger.error('Registration failed', { error: error.message, email });
      throw this.handleAuthError(error);
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      logger.info('Login attempt', { email });
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Get user role from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        throw new Error('User data not found');
      }

      const userData = userDoc.data();

      if (!userData.isActive) {
        throw new Error('Account is deactivated');
      }

      logger.logAuthEvent('User Logged In', user.uid);
      logger.info('Login successful', { userId: user.uid });

      return { success: true, user, userData };
    } catch (error) {
      logger.error('Login failed', { error: error.message, email });
      throw this.handleAuthError(error);
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      const userId = auth.currentUser?.uid;
      await signOut(auth);
      
      logger.logAuthEvent('User Logged Out', userId);
      logger.info('Logout successful', { userId });
      
      return { success: true };
    } catch (error) {
      logger.error('Logout failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Reset password
   */
  async resetPassword(email) {
    try {
      logger.info('Password reset requested', { email });
      
      await sendPasswordResetEmail(auth, email);
      
      logger.info('Password reset email sent', { email });
      return { success: true, message: 'Password reset email sent' };
    } catch (error) {
      logger.error('Password reset failed', { error: error.message, email });
      throw this.handleAuthError(error);
    }
  }

  /**
   * Get current user data
   */
  async getCurrentUserData() {
    try {
      const user = auth.currentUser;
      if (!user) return null;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        return null;
      }

      return { ...userDoc.data(), uid: user.uid };
    } catch (error) {
      logger.error('Failed to get user data', { error: error.message });
      throw error;
    }
  }

  /**
   * Handle authentication errors
   */
  handleAuthError(error) {
    const errorMessages = {
      'auth/email-already-in-use': 'Email already in use',
      'auth/invalid-email': 'Invalid email address',
      'auth/operation-not-allowed': 'Operation not allowed',
      'auth/weak-password': 'Password is too weak',
      'auth/user-disabled': 'User account is disabled',
      'auth/user-not-found': 'User not found',
      'auth/wrong-password': 'Invalid credentials',
      'auth/too-many-requests': 'Too many attempts. Please try again later'
    };

    return new Error(errorMessages[error.code] || error.message);
  }
}

export default new AuthService();