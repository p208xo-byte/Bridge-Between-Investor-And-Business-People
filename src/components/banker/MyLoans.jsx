import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import bankerService from '../../services/banker.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const MyLoans = () => {
  const { currentUser } = useAuth();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchMyLoans();
  }, [currentUser.uid]);

  const fetchMyLoans = async () => {
    try {
      setLoading(true);
      const myLoans = await bankerService.getLoansByBanker(currentUser.uid);
      setLoans(myLoans);
      logger.logUserAction(currentUser.uid, 'View My Loans');
    } catch (error) {
      logger.error('Failed to fetch loans', { error: error.message });
      setMessage({ type: 'error', text: 'Failed to load your loans' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (loanId) => {
    if (!window.confirm('Are you sure you want to delete this loan?')) {
      return;
    }

    try {
      await bankerService.deleteLoan(loanId, currentUser.uid);
      setMessage({ type: 'success', text: 'Loan deleted successfully' });
      setLoans(loans.filter(loan => loan.id !== loanId));
    } catch (error) {
      logger.error('Failed to delete loan', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>My Loan Offerings</h1>
        <p className="dashboard-subtitle">Manage all your loan details</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loans.length > 0 ? (
        <div className="ideas-list">
          {loans.map((loan) => (
            <div key={loan.id} className="idea-card">
              <div className="idea-header">
                <h3>{loan.bankName}</h3>
                <span className="category-badge">{loan.loanType}</span>
              </div>
              <p className="idea-description">{loan.description || 'No description provided'}</p>
              <div className="idea-details">
                <div className="detail-item">
                  <strong>Interest Rate:</strong> {loan.interestRate}%
                </div>
                <div className="detail-item">
                  <strong>Loan Amount:</strong> ${loan.minAmount.toLocaleString()} - ${loan.maxAmount.toLocaleString()}
                </div>
                {loan.tenure && (
                  <div className="detail-item">
                    <strong>Tenure:</strong> {loan.tenure}
                  </div>
                )}
                <div className="detail-item">
                  <strong>Contact:</strong> {loan.contactEmail}
                </div>
              </div>
              <div className="idea-footer">
                <div className="idea-stats">
                  <span>👁 {loan.views || 0} views</span>
                  <span>📞 {loan.inquiries || 0} inquiries</span>
                </div>
                <div className="idea-actions">
                  <button
                    onClick={() => handleDelete(loan.id)}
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
          <p>You haven't posted any loan offerings yet.</p>
        </div>
      )}
    </div>
  );
};

export default MyLoans;