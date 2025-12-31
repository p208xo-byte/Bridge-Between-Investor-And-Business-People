/**
 * Logger Service - Handles all application logging
 * Logs are stored in Firebase Firestore and console
 */
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

const LOG_LEVELS = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG'
};

class LoggerService {
  constructor() {
    this.logsCollection = collection(db, 'logs');
  }

  /**
   * Log message to console and Firebase
   */
  async log(level, message, data = {}) {
    const logEntry = {
      level,
      message,
      data,
      timestamp: serverTimestamp(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // Console logging
    const consoleMethod = level === LOG_LEVELS.ERROR ? 'error' : 
                         level === LOG_LEVELS.WARNING ? 'warn' : 'log';
    console[consoleMethod](`[${level}] ${message}`, data);

    // Firebase logging (only in production or for important logs)
    try {
      if (process.env.NODE_ENV === 'production' || level === LOG_LEVELS.ERROR) {
        await addDoc(this.logsCollection, logEntry);
      }
    } catch (error) {
      console.error('Failed to log to Firebase:', error);
    }
  }

  info(message, data) {
    return this.log(LOG_LEVELS.INFO, message, data);
  }

  warning(message, data) {
    return this.log(LOG_LEVELS.WARNING, message, data);
  }

  error(message, data) {
    return this.log(LOG_LEVELS.ERROR, message, data);
  }

  debug(message, data) {
    return this.log(LOG_LEVELS.DEBUG, message, data);
  }

  // Activity logging
  logUserAction(userId, action, details = {}) {
    return this.info(`User Action: ${action}`, {
      userId,
      action,
      ...details
    });
  }

  logAuthEvent(event, userId = null) {
    return this.info(`Auth Event: ${event}`, { event, userId });
  }

  logDatabaseOperation(operation, collection, documentId = null) {
    return this.info(`Database Operation: ${operation}`, {
      operation,
      collection,
      documentId
    });
  }
}

export default new LoggerService();