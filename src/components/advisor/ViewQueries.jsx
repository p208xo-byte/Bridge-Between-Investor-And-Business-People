import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import advisorService from '../../services/advisor.service';
import logger from '../../services/logger.service';
import LoadingSpinner from '../common/LoadingSpinner';
import '../../styles/components/Dashboard.css';

const ViewQueries = () => {
  const { currentUser } = useAuth();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [solution, setSolution] = useState('');

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      setLoading(true);
      const allQueries = await advisorService.getAllQueries();
      setQueries(allQueries);
      logger.logUserAction(currentUser.uid, 'View Business Queries');
    } catch (error) {
      logger.error('Failed to fetch queries', { error: error.message });
      setMessage({ type: 'error', text: 'Failed to load queries' });
    } finally {
      setLoading(false);
    }
  };

  const handleProvideSolution = (query) => {
    setSelectedQuery(query);
    setSolution('');
  };

  const submitSolution = async () => {
    if (!solution.trim()) {
      alert('Please enter a solution');
      return;
    }

    try {
      await advisorService.postSolution(currentUser.uid, selectedQuery.id, {
        content: solution
      });
      setMessage({ type: 'success', text: 'Solution posted successfully!' });
      setSelectedQuery(null);
      setSolution('');
      fetchQueries();
    } catch (error) {
      logger.error('Failed to post solution', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Business Queries</h1>
        <p className="dashboard-subtitle">Help businesses by providing expert solutions</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {queries.length > 0 ? (
        <div className="ideas-list">
          {queries.map((query) => (
            <div key={query.id} className="idea-card">
              <div className="idea-header">
                <h3>{query.title}</h3>
                <span className={`category-badge ${query.status === 'pending' ? 'pending' : 'answered'}`}>
                  {query.status}
                </span>
              </div>
              <p className="idea-description">{query.description}</p>
              <div className="idea-details">
                <div className="detail-item">
                  <strong>Category:</strong> {query.category}
                </div>
                <div className="detail-item">
                  <strong>Priority:</strong> {query.priority}
                </div>
                <div className="detail-item">
                  <strong>Posted by:</strong> {query.userName}
                </div>
              </div>
              <div className="idea-footer">
                <div className="idea-stats">
                  <span>💬 {query.responses || 0} responses</span>
                </div>
                <button
                  onClick={() => handleProvideSolution(query)}
                  className="btn btn-primary"
                  disabled={query.status === 'answered'}
                >
                  Provide Solution
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-ideas">
          <p>No business queries available at the moment.</p>
        </div>
      )}

      {selectedQuery && (
        <div className="modal-overlay" onClick={() => setSelectedQuery(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Provide Solution</h2>
            <p><strong>Query:</strong> {selectedQuery.title}</p>
            <textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="Provide your expert solution..."
              rows="8"
            />
            <div className="modal-actions">
              <button onClick={() => setSelectedQuery(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={submitSolution} className="btn btn-primary">
                Submit Solution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewQueries;