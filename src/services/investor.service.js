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

class InvestorService {
  constructor() {
    this.proposalsCollection = collection(db, 'investorProposals');
    this.interestsCollection = collection(db, 'investorInterests');
  }

  async postProposal(userId, proposalData) {
    try {
      logger.info('Posting investor proposal', {
        userId,
        title: proposalData.title
      });

      const proposal = {
        userId,
        title: proposalData.title,
        description: proposalData.description,
        investmentRange: proposalData.investmentRange,
        preferredCategories: proposalData.preferredCategories || [],
        investmentCriteria: proposalData.investmentCriteria || '',
        expectedReturns: proposalData.expectedReturns || '',
        timeFrame: proposalData.timeFrame || '',
        status: 'active',
        views: 0,
        contacts: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(this.proposalsCollection, proposal);

      logger.logUserAction(userId, 'Post Investor Proposal', {
        proposalId: docRef.id
      });
      logger.logDatabaseOperation('CREATE', 'investorProposals', docRef.id);

      return { success: true, proposalId: docRef.id };
    } catch (error) {
      logger.error('Failed to post investor proposal', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async getAllProposals(filters = {}) {
    try {
      logger.info('Fetching all investor proposals', { filters });

      const q = query(this.proposalsCollection);
      const querySnapshot = await getDocs(q);
      const proposals = [];

      for (const snapshot of querySnapshot.docs) {
        const proposalData = { id: snapshot.id, ...snapshot.data() };
        
        try {
          const userRef = doc(db, 'users', proposalData.userId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            proposalData.investorName = userSnap.data().name;
            proposalData.investorEmail = userSnap.data().email;
          }
        } catch (err) {
          console.error('Error fetching user:', err);
        }

        proposals.push(proposalData);
      }

      logger.info('Investor proposals fetched', { count: proposals.length });
      return proposals;
    } catch (error) {
      logger.error('Failed to fetch investor proposals', {
        error: error.message
      });
      throw error;
    }
  }

  async getProposalsByInvestor(userId) {
    try {
      logger.info('Fetching investor proposals', { userId });

      const q = query(
        this.proposalsCollection,
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const proposals = querySnapshot.docs.map(snapshot => ({
        id: snapshot.id,
        ...snapshot.data()
      }));

      proposals.sort((a, b) => {
        if (!a.createdAt || !b.createdAt) return 0;
        return b.createdAt.toMillis() - a.createdAt.toMillis();
      });

      logger.info('Investor proposals fetched', {
        userId,
        count: proposals.length
      });

      return proposals;
    } catch (error) {
      logger.error('Failed to fetch investor proposals', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  async expressInterest(investorId, ideaId, message) {
    try {
      logger.info('Expressing interest in business idea', {
        investorId,
        ideaId
      });

      const interest = {
        investorId,
        ideaId,
        message,
        status: 'pending',
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(this.interestsCollection, interest);

      const ideaRef = doc(db, 'businessIdeas', ideaId);
      const ideaSnap = await getDoc(ideaRef);
      if (ideaSnap.exists()) {
        await updateDoc(ideaRef, {
          interests: (ideaSnap.data().interests || 0) + 1
        });
      }

      logger.logUserAction(investorId, 'Express Interest', {
        ideaId,
        interestId: docRef.id
      });

      return { success: true, interestId: docRef.id };
    } catch (error) {
      logger.error('Failed to express interest', {
        error: error.message,
        investorId,
        ideaId
      });
      throw error;
    }
  }

  async getInterestsByInvestor(investorId) {
    try {
      const q = query(
        this.interestsCollection,
        where('investorId', '==', investorId)
      );

      const querySnapshot = await getDocs(q);
      const interests = [];

      for (const snapshot of querySnapshot.docs) {
        const interestData = { id: snapshot.id, ...snapshot.data() };
        
        try {
          const ideaRef = doc(db, 'businessIdeas', interestData.ideaId);
          const ideaSnap = await getDoc(ideaRef);
          if (ideaSnap.exists()) {
            interestData.ideaTitle = ideaSnap.data().title;
          }
        } catch (err) {
          console.error('Error fetching idea:', err);
        }

        interests.push(interestData);
      }

      return interests;
    } catch (error) {
      logger.error('Failed to fetch investor interests', {
        error: error.message,
        investorId
      });
      throw error;
    }
  }

  async getInterestsForIdea(ideaId) {
    try {
      const q = query(
        this.interestsCollection,
        where('ideaId', '==', ideaId)
      );

      const querySnapshot = await getDocs(q);
      const interests = [];

      for (const snapshot of querySnapshot.docs) {
        const interestData = { id: snapshot.id, ...snapshot.data() };
        
        try {
          const userRef = doc(db, 'users', interestData.investorId);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            interestData.investorName = userSnap.data().name;
            interestData.investorEmail = userSnap.data().email;
          }
        } catch (err) {
          console.error('Error fetching user:', err);
        }

        interests.push(interestData);
      }

      return interests;
    } catch (error) {
      logger.error('Failed to fetch idea interests', {
        error: error.message,
        ideaId
      });
      throw error;
    }
  }

  async updateProposal(proposalId, userId, updateData) {
    try {
      logger.info('Updating investor proposal', { proposalId, userId });

      const proposalRef = doc(db, 'investorProposals', proposalId);
      const proposalSnap = await getDoc(proposalRef);
      
      if (!proposalSnap.exists()) {
        throw new Error('Proposal not found');
      }

      if (proposalSnap.data().userId !== userId) {
        throw new Error('Unauthorized to update this proposal');
      }

      await updateDoc(proposalRef, {
        ...updateData,
        updatedAt: serverTimestamp()
      });

      logger.logUserAction(userId, 'Update Investor Proposal', { proposalId });

      return { success: true };
    } catch (error) {
      logger.error('Failed to update investor proposal', {
        error: error.message,
        proposalId,
        userId
      });
      throw error;
    }
  }

  async deleteProposal(proposalId, userId) {
    try {
      logger.info('Deleting investor proposal', { proposalId, userId });

      const proposalRef = doc(db, 'investorProposals', proposalId);
      const proposalSnap = await getDoc(proposalRef);
      
      if (!proposalSnap.exists()) {
        throw new Error('Proposal not found');
      }

      if (proposalSnap.data().userId !== userId) {
        throw new Error('Unauthorized to delete this proposal');
      }

      await deleteDoc(proposalRef);

      logger.logUserAction(userId, 'Delete Investor Proposal', { proposalId });

      return { success: true };
    } catch (error) {
      logger.error('Failed to delete investor proposal', {
        error: error.message,
        proposalId,
        userId
      });
      throw error;
    }
  }
}

export default new InvestorService();