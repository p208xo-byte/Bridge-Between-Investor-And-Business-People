import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, role }) => {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!currentUser || !userData) {
    return <Navigate to="/login" />;
  }

  if (role && userData.role !== role) {
    return <Navigate to={`/${userData.role}/dashboard`} />;
  }

  return children;
};

export default ProtectedRoute;