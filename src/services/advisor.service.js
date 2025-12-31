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

class AdvisorService {
  constructor() {
    this.informationCollection = collection(db, 'advisorInformation');
    this.queriesCollection = collection(db, 'businessQueries');
    this.solutionsCollection = collection(db, 'advisorSolutions');
  }

  /**
   * Post advisor information/article
   */
  async postInformation(userId, infoData) {
    try {
      logger.info('Posting advisor information', {
        userId,
        title: infoData.title
      });

      const information = {
        userId,
        title: infoData.title,
        content: infoData.content,
        category: infoData.category,
        tags: infoData.tags || [],
        isPremium: infoData.isPremium || false,
        views: 0,
        likes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(this.informationCollection, information);

      logger.logUserAction(userId, 'Post Advisor Information', {
        infoId: docRef.id
      });
      logger.logDatabaseOperation('CREATE', 'advisorInformation', docRef.id);

      return { success: true, infoId: docRef.id };
    } catch (error) {
      logger.error('Failed to post advisor information', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get all advisor information
   */
  async getAllInformation(filters = {}) {
    try {
      logger.info('Fetching all advisor information', { filters });

      let q = query(this.informationCollection);

      if (filters.category) {
        q = query(
          this.informationCollection,
          where('category', '==', filters.category)
        );
      }

      const querySnapshot = await getDocs(q);
      const information = [];

      for (const docSnap of querySnapshot.docs) {
        const infoData = { id: docSnap.id, ...docSnap.data() };
        
        // Get advisor data
        const userDocRef = doc(db, 'users', infoData.userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          infoData.advisorName = userDoc.data().name;
          infoData.advisorBio = userDoc.data().bio;
        }

        information.push(infoData);
      }

      logger.info('Advisor information fetched', { count: information.length });
      return information;
    } catch (error) {
      logger.error('Failed to fetch advisor information', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get information by advisor
   */
  async getInformationByAdvisor(userId) {
    try {
      logger.info('Fetching advisor information', { userId });

      const q = query(
        this.informationCollection,
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const information = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      logger.info('Advisor information fetched', {
        userId,
        count: information.length
      });

      return information;
    } catch (error) {
      logger.error('Failed to fetch advisor information', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Submit business query
   */
  async submitQuery(userId, queryData) {
    try {
      logger.info('Submitting business query', { userId });

      const businessQuery = {
        userId,
        title: queryData.title,
        description: queryData.description,
        category: queryData.category,
        priority: queryData.priority || 'medium',
        status: 'pending',
        responses: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const docRef = await addDoc(this.queriesCollection, businessQuery);

      logger.logUserAction(userId, 'Submit Business Query', {
        queryId: docRef.id
      });
      logger.logDatabaseOperation('CREATE', 'businessQueries', docRef.id);

      return { success: true, queryId: docRef.id };
    } catch (error) {
      logger.error('Failed to submit business query', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get all business queries
   */
  async getAllQueries(filters = {}) {
    try {
      logger.info('Fetching all business queries', { filters });

      let q = query(this.queriesCollection);

      if (filters.status) {
        q = query(
          this.queriesCollection,
          where('status', '==', filters.status)
        );
      }

      const querySnapshot = await getDocs(q);
      const queries = [];

      for (const docSnap of querySnapshot.docs) {
        const queryData = { id: docSnap.id, ...docSnap.data() };
        
        // Get user data
        const userDocRef = doc(db, 'users', queryData.userId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          queryData.userName = userDoc.data().name;
        }

        queries.push(queryData);
      }

      logger.info('Business queries fetched', { count: queries.length });
      return queries;
    } catch (error) {
      logger.error('Failed to fetch business queries', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get queries by user
   */
  async getQueriesByUser(userId) {
    try {
      logger.info('Fetching user queries', { userId });

      const q = query(
        this.queriesCollection,
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const queries = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      logger.info('User queries fetched', { userId, count: queries.length });
      return queries;
    } catch (error) {
      logger.error('Failed to fetch user queries', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Post solution to query
   */
  async postSolution(advisorId, queryId, solutionData) {
    try {
      logger.info('Posting solution', { advisorId, queryId });

      const solution = {
        advisorId,
        queryId,
        content: solutionData.content,
        attachments: solutionData.attachments || [],
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(this.solutionsCollection, solution);

      // Update query status and response count
      const queryDocRef = doc(db, 'businessQueries', queryId);
      const queryDoc = await getDoc(queryDocRef);
      
      if (queryDoc.exists()) {
        await updateDoc(queryDocRef, {
          status: 'answered',
          responses: (queryDoc.data().responses || 0) + 1,
          updatedAt: serverTimestamp()
        });
      }

      logger.logUserAction(advisorId, 'Post Solution', {
        queryId,
        solutionId: docRef.id
      });
      logger.logDatabaseOperation('CREATE', 'advisorSolutions', docRef.id);

      return { success: true, solutionId: docRef.id };
    } catch (error) {
      logger.error('Failed to post solution', {
        error: error.message,
        advisorId,
        queryId
      });
      throw error;
    }
  }

  /**
   * Get solutions for query
   */
  async getSolutionsForQuery(queryId) {
    try {
      logger.info('Fetching solutions for query', { queryId });

      const q = query(
        this.solutionsCollection,
        where('queryId', '==', queryId)
      );

      const querySnapshot = await getDocs(q);
      const solutions = [];

      for (const docSnap of querySnapshot.docs) {
        const solutionData = { id: docSnap.id, ...docSnap.data() };
        
        // Get advisor data
        const userDocRef = doc(db, 'users', solutionData.advisorId);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          solutionData.advisorName = userDoc.data().name;
          solutionData.advisorBio = userDoc.data().bio;
        }

        solutions.push(solutionData);
      }

      logger.info('Solutions fetched', { queryId, count: solutions.length });
      return solutions;
    } catch (error) {
      logger.error('Failed to fetch solutions', {
        error: error.message,
        queryId
      });
      throw error;
    }
  }

  /**
   * Get solutions by advisor
   */
  async getSolutionsByAdvisor(advisorId) {
    try {
      logger.info('Fetching advisor solutions', { advisorId });

      const q = query(
        this.solutionsCollection,
        where('advisorId', '==', advisorId)
      );

      const querySnapshot = await getDocs(q);
      const solutions = [];

      for (const docSnap of querySnapshot.docs) {
        const solutionData = { id: docSnap.id, ...docSnap.data() };
        
        // Get query data
        const queryDocRef = doc(db, 'businessQueries', solutionData.queryId);
        const queryDoc = await getDoc(queryDocRef);
        if (queryDoc.exists()) {
          solutionData.queryTitle = queryDoc.data().title;
        }

        solutions.push(solutionData);
      }

      logger.info('Advisor solutions fetched', {
        advisorId,
        count: solutions.length
      });

      return solutions;
    } catch (error) {
      logger.error('Failed to fetch advisor solutions', {
        error: error.message,
        advisorId
      });
      throw error;
    }
  }

  /**
   * Update information
   */
  async updateInformation(infoId, userId, updateData) {
    try {
      logger.info('Updating advisor information', { infoId, userId });

      const infoDocRef = doc(db, 'advisorInformation', infoId);
      const infoDoc = await getDoc(infoDocRef);
      
      if (!infoDoc.exists()) {
        throw new Error('Information not found');
      }

      if (infoDoc.data().userId !== userId) {
        throw new Error('Unauthorized to update this information');
      }

      await updateDoc(infoDocRef, {
        ...updateData,
        updatedAt: serverTimestamp()
      });

      logger.logUserAction(userId, 'Update Advisor Information', { infoId });

      return { success: true };
    } catch (error) {
      logger.error('Failed to update advisor information', {
        error: error.message,
        infoId,
        userId
      });
      throw error;
    }
  }

  /**
   * Delete information
   */
  async deleteInformation(infoId, userId) {
    try {
      logger.info('Deleting advisor information', { infoId, userId });

      const infoDocRef = doc(db, 'advisorInformation', infoId);
      const infoDoc = await getDoc(infoDocRef);
      
      if (!infoDoc.exists()) {
        throw new Error('Information not found');
      }

      if (infoDoc.data().userId !== userId) {
        throw new Error('Unauthorized to delete this information');
      }

      await deleteDoc(infoDocRef);

      logger.logUserAction(userId, 'Delete Advisor Information', { infoId });

      return { success: true };
    } catch (error) {
      logger.error('Failed to delete advisor information', {
        error: error.message,
        infoId,
        userId
      });
      throw error;
    }
  }
}

export default new AdvisorService();