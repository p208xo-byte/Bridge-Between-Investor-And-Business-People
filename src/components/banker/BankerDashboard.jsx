import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import bankerService from '../../services/banker.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const BankerDashboard = () => {
  const { userData, currentUser } = useAuth();
  const [myLoans, setMyLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    logger.logUserAction(currentUser.uid, 'View Banker Dashboard');
  }, [currentUser.uid]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const loans = await bankerService.getLoansByBanker(currentUser.uid);
      setMyLoans(loans);
    } catch (error) {
      logger.error('Failed to fetch dashboard data', { error: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const totalViews = myLoans.reduce((sum, loan) => sum + (loan.views || 0), 0);
  const totalInquiries = myLoans.reduce((sum, loan) => sum + (loan.inquiries || 0), 0);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {userData?.name}!</h1>
        <p className="dashboard-subtitle">Manage your loan offerings</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{myLoans.length}</h3>
          <p>Posted Loans</p>
        </div>
        <div className="stat-card">
          <h3>{totalViews}</h3>
          <p>Total Views</p>
        </div>
        <div className="stat-card">
          <h3>{totalInquiries}</h3>
          <p>Inquiries</p>
        </div>
        <div className="stat-card">
          <h3>Active</h3>
          <p>Status</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/banker/post-loan" className="btn btn-primary">
          Post New Loan
        </Link>
        <Link to="/banker/my-loans" className="btn btn-secondary">
          View My Loans
        </Link>
      </div>
    </div>
  );
};

export default BankerDashboard;