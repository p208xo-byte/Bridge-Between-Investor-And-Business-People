import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import investorService from '../../services/investor.service';
import logger from '../../services/logger.service';
import { BUSINESS_CATEGORIES, INVESTMENT_RANGES } from '../../utils/constants';
import { validateRequired } from '../../utils/validators';
import '../../styles/components/Form.css';

const PostInvestorProposal = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    investmentRange: '',
    preferredCategories: [],
    investmentCriteria: '',
    expectedReturns: '',
    timeFrame: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCategoryChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setFormData(prev => ({ ...prev, preferredCategories: selected }));
  };

  const validate = () => {
    const newErrors = {};

    if (!validateRequired(formData.title)) {
      newErrors.title = 'Title is required';
    }

    if (!validateRequired(formData.description)) {
      newErrors.description = 'Description is required';
    }

    if (!validateRequired(formData.investmentRange)) {
      newErrors.investmentRange = 'Investment range is required';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const result = await investorService.postProposal(currentUser.uid, formData);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Investment proposal posted successfully!' });
        setTimeout(() => {
          navigate('/investor/my-proposals');
        }, 2000);
      }
    } catch (error) {
      logger.error('Failed to post proposal', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>Post Investment Proposal</h1>
        <p>Share your investment criteria with entrepreneurs</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="title">Proposal Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={errors.title ? 'error' : ''}
            placeholder="e.g., Tech Startup Investment Opportunity"
            disabled={loading}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Investment Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'error' : ''}
            placeholder="Describe what you're looking to invest in"
            rows="6"
            disabled={loading}
          />
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="investmentRange">Investment Range *</label>
          <select
            id="investmentRange"
            name="investmentRange"
            value={formData.investmentRange}
            onChange={handleChange}
            className={errors.investmentRange ? 'error' : ''}
            disabled={loading}
          >
            <option value="">Select investment range</option>
            {INVESTMENT_RANGES.map(range => (
              <option key={range} value={range}>{range}</option>
            ))}
          </select>
          {errors.investmentRange && <span className="error-text">{errors.investmentRange}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="preferredCategories">Preferred Categories (Hold Ctrl to select multiple)</label>
          <select
            id="preferredCategories"
            name="preferredCategories"
            multiple
            value={formData.preferredCategories}
            onChange={handleCategoryChange}
            size="5"
            disabled={loading}
          >
            {BUSINESS_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="investmentCriteria">Investment Criteria</label>
          <textarea
            id="investmentCriteria"
            name="investmentCriteria"
            value={formData.investmentCriteria}
            onChange={handleChange}
            placeholder="What are your investment criteria?"
            rows="4"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="expectedReturns">Expected Returns</label>
          <input
            type="text"
            id="expectedReturns"
            name="expectedReturns"
            value={formData.expectedReturns}
            onChange={handleChange}
            placeholder="e.g., 20% ROI in 3 years"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="timeFrame">Investment Timeframe</label>
          <input
            type="text"
            id="timeFrame"
            name="timeFrame"
            value={formData.timeFrame}
            onChange={handleChange}
            placeholder="e.g., 3-5 years"
            disabled={loading}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/investor/dashboard')}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Posting...' : 'Post Proposal'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostInvestorProposal;