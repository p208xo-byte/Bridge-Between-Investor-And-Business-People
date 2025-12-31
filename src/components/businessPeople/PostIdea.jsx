import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import businessService from '../../services/business.service';
import logger from '../../services/logger.service';
import { BUSINESS_CATEGORIES } from '../../utils/constants';
import { validateRequired, validateAmount } from '../../utils/validators';
import '../../styles/components/Form.css';

const PostIdea = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    fundingRequired: '',
    businessPlan: '',
    targetMarket: '',
    revenueModel: ''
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

  const validate = () => {
    const newErrors = {};

    if (!validateRequired(formData.title)) {
      newErrors.title = 'Title is required';
    }

    if (!validateRequired(formData.description)) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 50) {
      newErrors.description = 'Description must be at least 50 characters';
    }

    if (!validateRequired(formData.category)) {
      newErrors.category = 'Category is required';
    }

    if (!validateRequired(formData.fundingRequired)) {
      newErrors.fundingRequired = 'Funding amount is required';
    } else if (!validateAmount(formData.fundingRequired)) {
      newErrors.fundingRequired = 'Invalid funding amount';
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
      const result = await businessService.postIdea(currentUser.uid, formData);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Business idea posted successfully!' });
        logger.info('Business idea posted', { ideaId: result.ideaId });
        
        setTimeout(() => {
          navigate('/businessPeople/my-ideas');
        }, 2000);
      }
    } catch (error) {
      logger.error('Failed to post business idea', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>Post Your Business Idea</h1>
        <p>Share your innovative business concept with potential investors</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="title">Business Idea Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={errors.title ? 'error' : ''}
            placeholder="Enter a compelling title for your business idea"
            disabled={loading}
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="category">Business Category *</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={errors.category ? 'error' : ''}
            disabled={loading}
          >
            <option value="">Select a category</option>
            {BUSINESS_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <span className="error-text">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Business Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'error' : ''}
            placeholder="Describe your business idea in detail (minimum 50 characters)"
            rows="6"
            disabled={loading}
          />
          <small>{formData.description.length} characters</small>
          {errors.description && <span className="error-text">{errors.description}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="fundingRequired">Funding Required (USD) *</label>
          <input
            type="number"
            id="fundingRequired"
            name="fundingRequired"
            value={formData.fundingRequired}
            onChange={handleChange}
            className={errors.fundingRequired ? 'error' : ''}
            placeholder="Enter required funding amount"
            min="0"
            step="1000"
            disabled={loading}
          />
          {errors.fundingRequired && <span className="error-text">{errors.fundingRequired}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="targetMarket">Target Market</label>
          <input
            type="text"
            id="targetMarket"
            name="targetMarket"
            value={formData.targetMarket}
            onChange={handleChange}
            placeholder="Who are your target customers?"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="revenueModel">Revenue Model</label>
          <input
            type="text"
            id="revenueModel"
            name="revenueModel"
            value={formData.revenueModel}
            onChange={handleChange}
            placeholder="How will your business make money?"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="businessPlan">Business Plan Details</label>
          <textarea
            id="businessPlan"
            name="businessPlan"
            value={formData.businessPlan}
            onChange={handleChange}
            placeholder="Provide details about your business plan, strategy, and execution"
            rows="5"
            disabled={loading}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/businessPeople/dashboard')}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Posting...' : 'Post Business Idea'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostIdea;