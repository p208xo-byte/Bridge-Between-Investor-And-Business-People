import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import logger from './logger.service';

class BankerService {
  constructor() {
    this.loansCollection = collection(db, 'loanDetails');
  }

  /**
   * Post loan details
   */
  async postLoan(userId, loanData) {
    try {
      logger.info('Posting loan details', { userId, title: loanData.title });

      const loan = {
        userId,
        bankName: loanData.bankName,
        loanType: loanData.loanType,
        interestRate: parseFloat(loanData.interestRate),
        minAmount: parseFloat(loanData.minAmount),
        maxAmount: parseFloat(loanData.maxAmount),
        tenure: loanData.tenure,
        eligibilityCriteria: loanData.eligibilityCriteria || '',
        requiredDocuments: loanData.requiredDocuments || '',
        processingTime: loanData.processingTime || '',
        description: loanData.description || '',
        contactEmail: loanData.contactEmail,
        contactPhone: loanData.contactPhone,
        status: 'active',
        views: 0,
        inquiries: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(this.loansCollection, loan);

      logger.logUserAction(userId, 'Post Loan Details', { loanId: docRef.id });
      logger.logDatabaseOperation('CREATE', 'loanDetails', docRef.id);

      return { success: true, loanId: docRef.id };
    } catch (error) {
      logger.error('Failed to post loan details', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get all loan details
   */
  async getAllLoans(filters = {}) {
    try {
      logger.info('Fetching all loan details', { filters });

      let q = query(this.loansCollection);

      if (filters.loanType) {
        q = query(
          this.loansCollection,
          where('loanType', '==', filters.loanType)
        );
      }

      const querySnapshot = await getDocs(q);
      const loans = [];

      for (const docSnap of querySnapshot.docs) {
        const loanData = { id: docSnap.id, ...docSnap.data() };
        
        // Get banker data
        const userDocRef = doc(db, 'users', loanData.userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          loanData.bankerName = userDoc.data().name;
        }

        loans.push(loanData);
      }

      logger.info('Loan details fetched', { count: loans.length });
      return loans;
    } catch (error) {
      logger.error('Failed to fetch loan details', { error: error.message });
      throw error;
    }
  }

  /**
   * Get loans by banker
   */
  async getLoansByBanker(userId) {
    try {
      logger.info('Fetching banker loan details', { userId });

      const q = query(
        this.loansCollection,
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const loans = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      logger.info('Banker loan details fetched', {
        userId,
        count: loans.length
      });

      return loans;
    } catch (error) {
      logger.error('Failed to fetch banker loan details', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get single loan by ID
   */
  async getLoanById(loanId) {
    try {
      logger.info('Fetching loan details', { loanId });

      const loanDocRef = doc(db, 'loanDetails', loanId);
      const loanDoc = await getDoc(loanDocRef);

      if (!loanDoc.exists()) {
        throw new Error('Loan details not found');
      }

      const loanData = { id: loanDoc.id, ...loanDoc.data() };

      // Get banker data
      const userDocRef = doc(db, 'users', loanData.userId);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        loanData.bankerName = userDoc.data().name;
      }

      // Increment views
      await updateDoc(loanDocRef, {
        views: (loanData.views || 0) + 1
      });

      logger.info('Loan details fetched', { loanId });
      return loanData;
    } catch (error) {
      logger.error('Failed to fetch loan details', {
        error: error.message,
        loanId
      });
      throw error;
    }
  }

  /**
   * Update loan details
   */
  async updateLoan(loanId, userId, updateData) {
    try {
      logger.info('Updating loan details', { loanId, userId });

      const loanDocRef = doc(db, 'loanDetails', loanId);
      const loanDoc = await getDoc(loanDocRef);
      
      if (!loanDoc.exists()) {
        throw new Error('Loan details not found');
      }

      if (loanDoc.data().userId !== userId) {
        throw new Error('Unauthorized to update these loan details');
      }

      await updateDoc(loanDocRef, {
        ...updateData,
        updatedAt: serverTimestamp()
      });

      logger.logUserAction(userId, 'Update Loan Details', { loanId });
      logger.logDatabaseOperation('UPDATE', 'loanDetails', loanId);

      return { success: true };
    } catch (error) {
      logger.error('Failed to update loan details', {
        error: error.message,
        loanId,
        userId
      });
      throw error;
    }
  }

  /**
   * Delete loan details
   */
  async deleteLoan(loanId, userId) {
    try {
      logger.info('Deleting loan details', { loanId, userId });

      const loanDocRef = doc(db, 'loanDetails', loanId);
      const loanDoc = await getDoc(loanDocRef);
      
      if (!loanDoc.exists()) {
        throw new Error('Loan details not found');
      }

      if (loanDoc.data().userId !== userId) {
        throw new Error('Unauthorized to delete these loan details');
      }

      await deleteDoc(loanDocRef);

      logger.logUserAction(userId, 'Delete Loan Details', { loanId });
      logger.logDatabaseOperation('DELETE', 'loanDetails', loanId);

      return { success: true };
    } catch (error) {
      logger.error('Failed to delete loan details', {
        error: error.message,
        loanId,
        userId
      });
      throw error;
    }
  }

  /**
   * Record loan inquiry
   */
  async recordInquiry(loanId, userId) {
    try {
      const loanDocRef = doc(db, 'loanDetails', loanId);
      const loanDoc = await getDoc(loanDocRef);
      
      if (loanDoc.exists()) {
        await updateDoc(loanDocRef, {
          inquiries: (loanDoc.data().inquiries || 0) + 1
        });

        logger.logUserAction(userId, 'Loan Inquiry', { loanId });
      }

      return { success: true };
    } catch (error) {
      logger.error('Failed to record inquiry', {
        error: error.message,
        loanId
      });
      throw error;
    }
  }
}

export default new BankerService();