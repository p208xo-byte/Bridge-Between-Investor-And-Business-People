import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import logger from '../../services/logger.service';
import { BUSINESS_CATEGORIES } from '../../utils/constants';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/CategoryList.css';

const CategoryList = () => {
  const { currentUser } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [businessIdeas, setBusinessIdeas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    logger.logUserAction(currentUser.uid, 'View Categories');
  }, [currentUser.uid]);

  const handleCategorySelect = async (category) => {
    setSelectedCategory(category);
    setLoading(true);
    setError(null);

    try {
      logger.logUserAction(currentUser.uid, 'Filter by Category', { category });
      const ideas = await businessService.getAllIdeas({ category });
      setBusinessIdeas(ideas);
    } catch (err) {
      logger.error('Failed to fetch business ideas', { error: err.message, category });
      setError('Failed to load business ideas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="category-container">
      <div className="category-header">
        <h1>Browse Business Categories</h1>
        <p>Explore business ideas across different industries</p>
      </div>

      <div className="category-grid">
        {BUSINESS_CATEGORIES.map((category) => (
          <div
            key={category}
            className={`category-card ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => handleCategorySelect(category)}
          >
            <h3>{category}</h3>
            <p>Click to view ideas</p>
          </div>
        ))}
      </div>

      {loading && <LoadingSpinner message="Loading business ideas..." />}

      {error && <div className="error-message">{error}</div>}

      {selectedCategory && !loading && businessIdeas.length > 0 && (
        <div className="ideas-section">
          <h2>Business Ideas in {selectedCategory}</h2>
          <div className="ideas-list">
            {businessIdeas.map((idea) => (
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
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedCategory && !loading && businessIdeas.length === 0 && (
        <div className="no-ideas">
          <p>No business ideas found in this category yet.</p>
        </div>
      )}
    </div>
  );
};

export default CategoryList;