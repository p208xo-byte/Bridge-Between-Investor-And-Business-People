export const USER_ROLES = {
  USER: 'user',
  BUSINESS_PEOPLE: 'businessPeople',
  INVESTOR: 'investor',
  BANKER: 'banker',
  ADVISOR: 'advisor'
};

export const BUSINESS_CATEGORIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Real Estate',
  'E-commerce',
  'Education',
  'Food & Beverage',
  'Manufacturing',
  'Retail',
  'Services',
  'Agriculture',
  'Energy',
  'Transportation',
  'Entertainment',
  'Other'
];

export const INVESTMENT_RANGES = [
  'Under $10,000',
  '$10,000 - $50,000',
  '$50,000 - $100,000',
  '$100,000 - $500,000',
  '$500,000 - $1,000,000',
  'Over $1,000,000'
];

export const PROPOSAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  UNDER_REVIEW: 'under_review'
};

export const SUBSCRIPTION_PLANS = {
  BASIC: { name: 'Basic', price: 29, features: ['View Proposals', 'Post Ideas'] },
  PREMIUM: { name: 'Premium', price: 99, features: ['All Basic', 'Priority Support', 'Analytics'] },
  ENTERPRISE: { name: 'Enterprise', price: 299, features: ['All Premium', 'Custom Solutions', 'Dedicated Manager'] }
};