import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import investorService from '../../services/investor.service';
import bankerService from '../../services/banker.service';
import advisorService from '../../services/advisor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const UserDashboard = () => {
  const { userData, currentUser } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    businessIdeas: [],
    investorProposals: [],
    loanDetails: [],
    advisorInfo: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ideas');

  useEffect(() => {
    fetchDashboardData();
    logger.logUserAction(currentUser.uid, 'View User Dashboard');
  }, [currentUser.uid]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [ideas, proposals, loans, info] = await Promise.all([
        businessService.getAllIdeas(),
        investorService.getAllProposals(),
        bankerService.getAllLoans(),
        advisorService.getAllInformation()
      ]);

      setDashboardData({
        businessIdeas: ideas.slice(0, 6),
        investorProposals: proposals.slice(0, 6),
        loanDetails: loans.slice(0, 6),
        advisorInfo: info.slice(0, 6)
      });
    } catch (err) {
      logger.error('Failed to fetch dashboard data', { error: err.message });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {userData?.name}!</h1>
        <p className="dashboard-subtitle">Explore business opportunities and connect with investors</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{dashboardData.businessIdeas.length}+</h3>
          <p>Business Ideas</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.investorProposals.length}+</h3>
          <p>Active Investors</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.loanDetails.length}+</h3>
          <p>Loan Options</p>
        </div>
        <div className="stat-card">
          <h3>{dashboardData.advisorInfo.length}+</h3>
          <p>Expert Advisors</p>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'ideas' ? 'active' : ''}`}
          onClick={() => setActiveTab('ideas')}
        >
          Business Ideas
        </button>
        <button
          className={`tab-btn ${activeTab === 'investors' ? 'active' : ''}`}
          onClick={() => setActiveTab('investors')}
        >
          Investors
        </button>
        <button
          className={`tab-btn ${activeTab === 'loans' ? 'active' : ''}`}
          onClick={() => setActiveTab('loans')}
        >
          Loans
        </button>
        <button
          className={`tab-btn ${activeTab === 'advisors' ? 'active' : ''}`}
          onClick={() => setActiveTab('advisors')}
        >
          Advisors
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'ideas' && (
          <div className="content-section">
            <h2>Latest Business Ideas</h2>
            <div className="card-grid">
              {dashboardData.businessIdeas.map((idea) => (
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
        )}

        {activeTab === 'investors' && (
          <div className="content-section">
            <h2>Active Investors</h2>
            <div className="card-grid">
              {dashboardData.investorProposals.map((proposal) => (
                <div key={proposal.id} className="content-card">
                  <div className="card-header">
                    <h3>{proposal.title}</h3>
                  </div>
                  <p className="card-description">{proposal.description.substring(0, 150)}...</p>
                  <div className="card-footer">
                    <span className="investment-range">{proposal.investmentRange}</span>
                    <span className="views">👁 {proposal.views} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'loans' && (
          <div className="content-section">
            <h2>Available Loans</h2>
            <div className="card-grid">
              {dashboardData.loanDetails.map((loan) => (
                <div key={loan.id} className="content-card">
                  <div className="card-header">
                    <h3>{loan.bankName}</h3>
                    <span className="category-badge">{loan.loanType}</span>
                  </div>
                  <p className="card-description">{loan.description?.substring(0, 150) || 'Loan details available'}...</p>
                  <div className="card-footer">
                    <span className="interest-rate">Rate: {loan.interestRate}%</span>
                    <span className="loan-amount">${loan.minAmount.toLocaleString()} - ${loan.maxAmount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'advisors' && (
          <div className="content-section">
            <h2>Expert Advisors</h2>
            <div className="card-grid">
              {dashboardData.advisorInfo.map((info) => (
                <div key={info.id} className="content-card">
                  <div className="card-header">
                    <h3>{info.title}</h3>
                    <span className="category-badge">{info.category}</span>
                  </div>
                  <p className="card-description">{info.content.substring(0, 150)}...</p>
                  <div className="card-footer">
                    <span className="advisor-name">By: {info.advisorName}</span>
                    <span className="views">👁 {info.views} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default UserDashboard;