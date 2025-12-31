import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import investorService from '../../services/investor.service';
import logger from '../../services/logger.service';
import { BUSINESS_CATEGORIES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const ViewProposals = () => {
  const { currentUser } = useAuth();
  const [businessIdeas, setBusinessIdeas] = useState([]);
  const [filteredIdeas, setFilteredIdeas] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [interestMessage, setInterestMessage] = useState('');
  const [selectedIdea, setSelectedIdea] = useState(null);

  useEffect(() => {
    fetchBusinessIdeas();
  }, []);

  useEffect(() => {
    filterIdeas();
  }, [selectedCategory, businessIdeas]);

  const fetchBusinessIdeas = async () => {
    try {
      setLoading(true);
      const ideas = await businessService.getAllIdeas();
      setBusinessIdeas(ideas);
      setFilteredIdeas(ideas);
      logger.logUserAction(currentUser.uid, 'View Business Proposals');
    } catch (error) {
      logger.error('Failed to fetch proposals', { error: error.message });
      setMessage({ type: 'error', text: 'Failed to load business proposals' });
    } finally {
      setLoading(false);
    }
  };

  const filterIdeas = () => {
    if (selectedCategory) {
      setFilteredIdeas(businessIdeas.filter(idea => idea.category === selectedCategory));
    } else {
      setFilteredIdeas(businessIdeas);
    }
  };

  const handleExpressInterest = async (idea) => {
    setSelectedIdea(idea);
  };

  const submitInterest = async () => {
    if (!interestMessage.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      await investorService.expressInterest(currentUser.uid, selectedIdea.id, interestMessage);
      setMessage({ type: 'success', text: 'Interest expressed successfully!' });
      setSelectedIdea(null);
      setInterestMessage('');
      logger.logUserAction(currentUser.uid, 'Express Interest', { ideaId: selectedIdea.id });
    } catch (error) {
      logger.error('Failed to express interest', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Browse Business Proposals</h1>
        <p className="dashboard-subtitle">Find the perfect investment opportunity</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="filter-section">
        <label htmlFor="category">Filter by Category:</label>
        <select
          id="category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {BUSINESS_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="ideas-list">
        {filteredIdeas.map((idea) => (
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
              <span className="idea-author">Posted by: {idea.userName}</span>
              <div className="idea-stats">
                <span>👁 {idea.views} views</span>
                <span>❤ {idea.interests} interests</span>
              </div>
              <button
                onClick={() => handleExpressInterest(idea)}
                className="btn btn-primary"
              >
                Express Interest
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedIdea && (
        <div className="modal-overlay" onClick={() => setSelectedIdea(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Express Interest</h2>
            <p>Send a message to {selectedIdea.userName}</p>
            <textarea
              value={interestMessage}
              onChange={(e) => setInterestMessage(e.target.value)}
              placeholder="Introduce yourself and explain your interest..."
              rows="5"
            />
            <div className="modal-actions">
              <button onClick={() => setSelectedIdea(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={submitInterest} className="btn btn-primary">
                Send Interest
              </button>
            </div>
          </div>
        </div>
      )}

      {filteredIdeas.length === 0 && (
        <div className="no-ideas">
          <p>No business proposals found.</p>
        </div>
      )}
    </div>
  );
};

export default ViewProposals;