import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import bankerService from '../../services/banker.service';
import logger from '../../services/logger.service';
import { validateRequired, validateAmount, validateEmail } from '../../utils/validators';
import '../../styles/components/Form.css';

const PostLoan = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bankName: '',
    loanType: '',
    interestRate: '',
    minAmount: '',
    maxAmount: '',
    tenure: '',
    eligibilityCriteria: '',
    requiredDocuments: '',
    processingTime: '',
    description: '',
    contactEmail: '',
    contactPhone: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loanTypes = [
    'Business Loan',
    'Term Loan',
    'Working Capital Loan',
    'Equipment Financing',
    'Line of Credit',
    'SBA Loan',
    'Commercial Real Estate Loan',
    'Invoice Financing',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!validateRequired(formData.bankName)) {
      newErrors.bankName = 'Bank name is required';
    }

    if (!validateRequired(formData.loanType)) {
      newErrors.loanType = 'Loan type is required';
    }

    if (!validateRequired(formData.interestRate) || !validateAmount(formData.interestRate)) {
      newErrors.interestRate = 'Valid interest rate is required';
    }

    if (!validateRequired(formData.minAmount) || !validateAmount(formData.minAmount)) {
      newErrors.minAmount = 'Valid minimum amount is required';
    }

    if (!validateRequired(formData.maxAmount) || !validateAmount(formData.maxAmount)) {
      newErrors.maxAmount = 'Valid maximum amount is required';
    }

    if (!validateRequired(formData.contactEmail) || !validateEmail(formData.contactEmail)) {
      newErrors.contactEmail = 'Valid contact email is required';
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
      const result = await bankerService.postLoan(currentUser.uid, formData);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Loan details posted successfully!' });
        setTimeout(() => {
          navigate('/banker/my-loans');
        }, 2000);
      }
    } catch (error) {
      logger.error('Failed to post loan', { error: error.message });
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h1>Post Loan Details</h1>
        <p>Share your loan offerings with businesses</p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="bankName">Bank/Institution Name *</label>
          <input
            type="text"
            id="bankName"
            name="bankName"
            value={formData.bankName}
            onChange={handleChange}
            className={errors.bankName ? 'error' : ''}
            placeholder="Enter bank name"
            disabled={loading}
          />
          {errors.bankName && <span className="error-text">{errors.bankName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="loanType">Loan Type *</label>
          <select
            id="loanType"
            name="loanType"
            value={formData.loanType}
            onChange={handleChange}
            className={errors.loanType ? 'error' : ''}
            disabled={loading}
          >
            <option value="">Select loan type</option>
            {loanTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.loanType && <span className="error-text">{errors.loanType}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="interestRate">Interest Rate (%) *</label>
          <input
            type="number"
            id="interestRate"
            name="interestRate"
            value={formData.interestRate}
            onChange={handleChange}
            className={errors.interestRate ? 'error' : ''}
            placeholder="e.g., 8.5"
            step="0.1"
            disabled={loading}
          />
          {errors.interestRate && <span className="error-text">{errors.interestRate}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="minAmount">Minimum Amount (USD) *</label>
            <input
              type="number"
              id="minAmount"
              name="minAmount"
              value={formData.minAmount}
              onChange={handleChange}
              className={errors.minAmount ? 'error' : ''}
              placeholder="10000"
              disabled={loading}
            />
            {errors.minAmount && <span className="error-text">{errors.minAmount}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="maxAmount">Maximum Amount (USD) *</label>
            <input
              type="number"
              id="maxAmount"
              name="maxAmount"
              value={formData.maxAmount}
              onChange={handleChange}
              className={errors.maxAmount ? 'error' : ''}
              placeholder="1000000"
              disabled={loading}
            />
            {errors.maxAmount && <span className="error-text">{errors.maxAmount}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tenure">Loan Tenure</label>
          <input
            type="text"
            id="tenure"
            name="tenure"
            value={formData.tenure}
            onChange={handleChange}
            placeholder="e.g., 1-5 years"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Loan Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the loan offering"
            rows="4"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="eligibilityCriteria">Eligibility Criteria</label>
          <textarea
            id="eligibilityCriteria"
            name="eligibilityCriteria"
            value={formData.eligibilityCriteria}
            onChange={handleChange}
            placeholder="Who can apply for this loan?"
            rows="3"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="requiredDocuments">Required Documents</label>
          <textarea
            id="requiredDocuments"
            name="requiredDocuments"
            value={formData.requiredDocuments}
            onChange={handleChange}
            placeholder="List required documents"
            rows="3"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="processingTime">Processing Time</label>
          <input
            type="text"
            id="processingTime"
            name="processingTime"
            value={formData.processingTime}
            onChange={handleChange}
            placeholder="e.g., 7-10 business days"
            disabled={loading}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contactEmail">Contact Email *</label>
            <input
              type="email"
              id="contactEmail"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              className={errors.contactEmail ? 'error' : ''}
              placeholder="contact@bank.com"
              disabled={loading}
            />
            {errors.contactEmail && <span className="error-text">{errors.contactEmail}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="contactPhone">Contact Phone</label>
            <input
              type="tel"
              id="contactPhone"
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              placeholder="+1234567890"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/banker/dashboard')}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Posting...' : 'Post Loan Details'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostLoan;