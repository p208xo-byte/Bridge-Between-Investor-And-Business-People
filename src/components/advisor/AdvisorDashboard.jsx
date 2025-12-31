import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import advisorService from '../../services/advisor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const AdvisorDashboard = () => {
  const { userData, currentUser } = useAuth();
  const [myInfo, setMyInfo] = useState([]);
  const [mySolutions, setMySolutions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    logger.logUserAction(currentUser.uid, 'View Advisor Dashboard');
  }, [currentUser.uid]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [info, solutions] = await Promise.all([
        advisorService.getInformationByAdvisor(currentUser.uid),
        advisorService.getSolutionsByAdvisor(currentUser.uid)
      ]);
      setMyInfo(info);
      setMySolutions(solutions);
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
        <p className="dashboard-subtitle">Share your expertise and help businesses succeed</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>{myInfo.length}</h3>
          <p>Published Articles</p>
        </div>
        <div className="stat-card">
          <h3>{mySolutions.length}</h3>
          <p>Solutions Provided</p>
        </div>
        <div className="stat-card">
          <h3>0</h3>
          <p>Pending Queries</p>
        </div>
        <div className="stat-card">
          <h3>Expert</h3>
          <p>Status</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/advisor/post-information" className="btn btn-primary">
          Post Information
        </Link>
        <Link to="/advisor/view-queries" className="btn btn-secondary">
          View Queries
        </Link>
      </div>
    </div>
  );
};

export default AdvisorDashboard;