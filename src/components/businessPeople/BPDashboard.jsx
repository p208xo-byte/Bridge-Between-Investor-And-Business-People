import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import investorService from '../../services/investor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const BPDashboard = () => {
  const { userData, currentUser } = useAuth();
  const [myIdeas, setMyIdeas] = useState([]);
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    logger.logUserAction(currentUser.uid, 'View Business People Dashboard');
  }, [currentUser.uid]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const ideas = await businessService.getIdeasByUser(currentUser.uid);
      setMyIdeas(ideas);

      // Get interests for all ideas
      const allInterests = [];
      for (const idea of ideas) {
        const ideaInterests = await investorService.getInterestsForIdea(idea.id);
        allInterests.push(...ideaInterests);
      }
      setInterests(allInterests);
    } catch (error) {
      logger.error('Failed to fetch dashboard data', { error: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const totalViews = myIdeas.reduce((sum, idea) => sum + (idea.views || 0), 0);
  const totalInterests = myIdeas.reduce((sum, idea) => sum + (idea.interests || 0), 0);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {userData?.name}!</h1>
        <p className="dashboard-subtitle">Manage your business ideas and connect with investors</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{myIdeas.length}</h3>
          <p>Posted Ideas</p>
        </div>
        <div className="stat-card">
          <h3>{totalViews}</h3>
          <p>Total Views</p>
        </div>
        <div className="stat-card">
          <h3>{totalInterests}</h3>
          <p>Investor Interests</p>
        </div>
        <div className="stat-card">
          <h3>{interests.length}</h3>
          <p>Direct Inquiries</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/businessPeople/post-idea" className="btn btn-primary">
          Post New Business Idea
        </Link>
        <Link to="/businessPeople/my-ideas" className="btn btn-secondary">
          View My Ideas
        </Link>
      </div>

      {myIdeas.length > 0 && (
        <div className="content-section">
          <h2>Recent Ideas</h2>
          <div className="card-grid">
            {myIdeas.slice(0, 3).map((idea) => (
              <div key={idea.id} className="content-card">
                <div className="card-header">
                  <h3>{idea.title}</h3>
                  <span className="category-badge">{idea.category}</span>
                </div>
                <p className="card-description">{idea.description.substring(0, 150)}...</p>
                <div className="card-footer">
                  <span className="funding">Funding: ${idea.fundingRequired.toLocaleString()}</span>
                  <div>
                    <span className="views">👁 {idea.views}</span>
                    <span className="views"> ❤ {idea.interests}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {myIdeas.length === 0 && (
        <div className="no-ideas">
          <h3>No ideas posted yet</h3>
          <p>Start by posting your first business idea!</p>
          <Link to="/businessPeople/post-idea" className="btn btn-primary">
            Post Your First Idea
          </Link>
        </div>
      )}
    </div>
  );
};

export default BPDashboard;