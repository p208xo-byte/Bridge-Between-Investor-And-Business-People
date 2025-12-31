import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const MyIdeas = () => {
  const { currentUser } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchMyIdeas();
  }, [currentUser.uid]);

  const fetchMyIdeas = async () => {
    try {
      setLoading(true);
      const myIdeas = await businessService.getIdeasByUser(currentUser.uid);
      setIdeas(myIdeas);
      logger.logUserAction(currentUser.uid, 'View My Ideas');
    } catch (error) {
      logger.error('Failed to fetch ideas', { error: error.message });
      setMessage({ type: 'error', text: 'Failed to load your ideas' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (ideaId) => {
    if (!window.confirm('Are you sure you want to delete this idea?')) {
      return;
    }

    try {
      await businessService.deleteIdea(ideaId, currentUser.uid);
      setMessage({ type: 'success', text: 'Idea deleted successfully' });
      setIdeas(ideas.filter(idea => idea.id !== ideaId));
    } catch (error) {
      logger.error('Failed to delete idea', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>My Business Ideas</h1>
        <p className="dashboard-subtitle">Manage all your posted business ideas</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {ideas.length > 0 ? (
        <div className="ideas-list">
          {ideas.map((idea) => (
            <div key={idea.id} className="idea-card">
              <div className="idea-header">
                <h3>{idea.title}</h3>
                <span className="category-badge">{idea.category}</span>
              </div>
              <p className="idea-description">{idea.description}</p>
              <div className="idea-details">
                <div className="detail-item">
                  <strong>Funding Required:</strong> ${idea.fundingRequired.toLocaleString()}
                </div>
                {idea.targetMarket && (
                  <div className="detail-item">
                    <strong>Target Market:</strong> {idea.targetMarket}
                  </div>
                )}
                {idea.revenueModel && (
                  <div className="detail-item">
                    <strong>Revenue Model:</strong> {idea.revenueModel}
                  </div>
                )}
              </div>
              <div className="idea-footer">
                <div className="idea-stats">
                  <span>👁 {idea.views || 0} views</span>
                  <span>❤ {idea.interests || 0} interests</span>
                </div>
                <div className="idea-actions">
                  <button
                    onClick={() => handleDelete(idea.id)}
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-ideas">
          <p>You haven't posted any business ideas yet.</p>
        </div>
      )}
    </div>
  );
};

export default MyIdeas;