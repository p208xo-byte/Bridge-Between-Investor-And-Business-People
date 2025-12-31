import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import investorService from '../../services/investor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const MyProposals = () => {
  const { currentUser } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchMyProposals();
  }, [currentUser.uid]);

  const fetchMyProposals = async () => {
    try {
      setLoading(true);
      const myProposals = await investorService.getProposalsByInvestor(currentUser.uid);
      setProposals(myProposals);
      logger.logUserAction(currentUser.uid, 'View My Proposals');
    } catch (error) {
      logger.error('Failed to fetch proposals', { error: error.message });
      setMessage({ type: 'error', text: 'Failed to load your proposals' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (proposalId) => {
    if (!window.confirm('Are you sure you want to delete this proposal?')) {
      return;
    }

    try {
      await investorService.deleteProposal(proposalId, currentUser.uid);
      setMessage({ type: 'success', text: 'Proposal deleted successfully' });
      setProposals(proposals.filter(p => p.id !== proposalId));
    } catch (error) {
      logger.error('Failed to delete proposal', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>My Investment Proposals</h1>
        <p className="dashboard-subtitle">Manage all your investment proposals</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {proposals.length > 0 ? (
        <div className="ideas-list">
          {proposals.map((proposal) => (
            <div key={proposal.id} className="idea-card">
              <div className="idea-header">
                <h3>{proposal.title}</h3>
              </div>
              <p className="idea-description">{proposal.description}</p>
              <div className="idea-details">
                <div className="detail-item">
                  <strong>Investment Range:</strong> {proposal.investmentRange}
                </div>
                {proposal.preferredCategories && proposal.preferredCategories.length > 0 && (
                  <div className="detail-item">
                    <strong>Preferred Categories:</strong> {proposal.preferredCategories.join(', ')}
                  </div>
                )}
                {proposal.timeFrame && (
                  <div className="detail-item">
                    <strong>Timeframe:</strong> {proposal.timeFrame}
                  </div>
                )}
              </div>
              <div className="idea-footer">
                <div className="idea-stats">
                  <span>👁 {proposal.views || 0} views</span>
                  <span>📞 {proposal.contacts || 0} contacts</span>
                </div>
                <div className="idea-actions">
                  <button
                    onClick={() => handleDelete(proposal.id)}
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
          <p>You haven't posted any investment proposals yet.</p>
        </div>
      )}
    </div>
  );
};

export default MyProposals;