import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import investorService from '../../services/investor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const InvestorDashboard = () => {
  const { userData, currentUser } = useAuth();
  const [businessIdeas, setBusinessIdeas] = useState([]);
  const [myInterests, setMyInterests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    logger.logUserAction(currentUser.uid, 'View Investor Dashboard');
  }, [currentUser.uid]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [ideas, interests] = await Promise.all([
        businessService.getAllIdeas(),
        investorService.getInterestsByInvestor(currentUser.uid)
      ]);
      setBusinessIdeas(ideas.slice(0, 6));
      setMyInterests(interests);
    } catch (error) {
      logger.error('Failed to fetch dashboard data', { error: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {userData?.name}!</h1>
        <p className="dashboard-subtitle">Discover promising business opportunities</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{businessIdeas.length}+</h3>
          <p>Available Ideas</p>
        </div>
        <div className="stat-card">
          <h3>{myInterests.length}</h3>
          <p>My Interests</p>
        </div>
        <div className="stat-card">
          <h3>0</h3>
          <p>Active Deals</p>
        </div>
        <div className="stat-card">
          <h3>Premium</h3>
          <p>Membership</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/investor/view-proposals" className="btn btn-primary">
          Browse Business Ideas
        </Link>
        <Link to="/investor/post-proposal" className="btn btn-secondary">
          Post Investment Criteria
        </Link>
      </div>

      <div className="content-section">
        <h2>Featured Business Ideas</h2>
        <div className="card-grid">
          {businessIdeas.map((idea) => (
            <div key={idea.id} className="content-card">
              <div className="card-header">
                <h3>{idea.title}</h3>
                <span className="category-badge">{idea.category}</span>
              </div>
              <p className="card-description">{idea.description.substring(0, 150)}...</p>
              <div className="card-footer">
                <span className="funding">Funding: ${idea.fundingRequired.toLocaleString()}</span>
                <span className="views">👁 {idea.views} views</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InvestorDashboard;