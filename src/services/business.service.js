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

class BusinessService {
  constructor() {
    this.ideasCollection = collection(db, 'businessIdeas');
    this.categoriesCollection = collection(db, 'categories');
  }

  /**
   * Post a new business idea
   */
  async postIdea(userId, ideaData) {
    try {
      logger.info('Posting business idea', { userId, title: ideaData.title });

      const idea = {
        userId,
        title: ideaData.title,
        description: ideaData.description,
        category: ideaData.category,
        fundingRequired: parseFloat(ideaData.fundingRequired),
        businessPlan: ideaData.businessPlan || '',
        targetMarket: ideaData.targetMarket || '',
        revenueModel: ideaData.revenueModel || '',
        status: 'active',
        views: 0,
        interests: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(this.ideasCollection, idea);

      logger.logUserAction(userId, 'Post Business Idea', { ideaId: docRef.id });
      logger.logDatabaseOperation('CREATE', 'businessIdeas', docRef.id);

      return { success: true, ideaId: docRef.id };
    } catch (error) {
      logger.error('Failed to post business idea', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get all business ideas
   */
  async getAllIdeas(filters = {}) {
    try {
      logger.info('Fetching all business ideas', { filters });

      let q = query(this.ideasCollection);

      if (filters.category) {
        q = query(
          this.ideasCollection,
          where('category', '==', filters.category)
        );
      }

      const querySnapshot = await getDocs(q);
      const ideas = [];

      for (const docSnap of querySnapshot.docs) {
        const ideaData = { id: docSnap.id, ...docSnap.data() };
        
        // Get user data
        const userDocRef = doc(db, 'users', ideaData.userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          ideaData.userName = userDoc.data().name;
          ideaData.userEmail = userDoc.data().email;
        }

        ideas.push(ideaData);
      }

      logger.info('Business ideas fetched', { count: ideas.length });
      return ideas;
    } catch (error) {
      logger.error('Failed to fetch business ideas', { error: error.message });
      throw error;
    }
  }

  /**
   * Get ideas by user
   */
  async getIdeasByUser(userId) {
    try {
      logger.info('Fetching user business ideas', { userId });

      const q = query(
        this.ideasCollection,
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const ideas = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      logger.info('User business ideas fetched', {
        userId,
        count: ideas.length
      });

      return ideas;
    } catch (error) {
      logger.error('Failed to fetch user business ideas', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get single idea by ID
   */
  async getIdeaById(ideaId) {
    try {
      logger.info('Fetching business idea', { ideaId });

      const ideaDocRef = doc(db, 'businessIdeas', ideaId);
      const ideaDoc = await getDoc(ideaDocRef);

      if (!ideaDoc.exists()) {
        throw new Error('Business idea not found');
      }

      const ideaData = { id: ideaDoc.id, ...ideaDoc.data() };

      // Get user data
      const userDocRef = doc(db, 'users', ideaData.userId);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        ideaData.userName = userDoc.data().name;
        ideaData.userEmail = userDoc.data().email;
      }

      // Increment views
      await updateDoc(ideaDocRef, {
        views: (ideaData.views || 0) + 1
      });

      logger.info('Business idea fetched', { ideaId });
      return ideaData;
    } catch (error) {
      logger.error('Failed to fetch business idea', {
        error: error.message,
        ideaId
      });
      throw error;
    }
  }

  /**
   * Update business idea
   */
  async updateIdea(ideaId, userId, updateData) {
    try {
      logger.info('Updating business idea', { ideaId, userId });

      const ideaDocRef = doc(db, 'businessIdeas', ideaId);
      const ideaDoc = await getDoc(ideaDocRef);
      
      if (!ideaDoc.exists()) {
        throw new Error('Business idea not found');
      }

      if (ideaDoc.data().userId !== userId) {
        throw new Error('Unauthorized to update this idea');
      }

      await updateDoc(ideaDocRef, {
        ...updateData,
        updatedAt: serverTimestamp()
      });

      logger.logUserAction(userId, 'Update Business Idea', { ideaId });
      logger.logDatabaseOperation('UPDATE', 'businessIdeas', ideaId);

      return { success: true };
    } catch (error) {
      logger.error('Failed to update business idea', {
        error: error.message,
        ideaId,
        userId
      });
      throw error;
    }
  }

  /**
   * Delete business idea
   */
  async deleteIdea(ideaId, userId) {
    try {
      logger.info('Deleting business idea', { ideaId, userId });

      const ideaDocRef = doc(db, 'businessIdeas', ideaId);
      const ideaDoc = await getDoc(ideaDocRef);
      
      if (!ideaDoc.exists()) {
        throw new Error('Business idea not found');
      }

      if (ideaDoc.data().userId !== userId) {
        throw new Error('Unauthorized to delete this idea');
      }

      await deleteDoc(ideaDocRef);

      logger.logUserAction(userId, 'Delete Business Idea', { ideaId });
      logger.logDatabaseOperation('DELETE', 'businessIdeas', ideaId);

      return { success: true };
    } catch (error) {
      logger.error('Failed to delete business idea', {
        error: error.message,
        ideaId,
        userId
      });
      throw error;
    }
  }

  /**
   * Get all categories
   */
  async getCategories() {
    try {
      const querySnapshot = await getDocs(this.categoriesCollection);
      const categories = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      return categories;
    } catch (error) {
      logger.error('Failed to fetch categories', { error: error.message });
      throw error;
    }
  }
}

export default new BusinessService();