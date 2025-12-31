import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

// Common Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// User Components
import UserDashboard from './components/user/UserDashboard';
import CategoryList from './components/user/CategoryList';

// Business People Components
import BPDashboard from './components/businessPeople/BPDashboard';
import PostIdea from './components/businessPeople/PostIdea';
import MyIdeas from './components/businessPeople/MyIdeas';

// Investor Components
import InvestorDashboard from './components/investor/InvestorDashboard';
import ViewProposals from './components/investor/ViewProposals';
import PostInvestorProposal from './components/investor/PostInvestorProposal';
import MyProposals from './components/investor/MyProposals';

// Banker Components
import BankerDashboard from './components/banker/BankerDashboard';
import PostLoan from './components/banker/PostLoan';
import MyLoans from './components/banker/MyLoans';

// Advisor Components
import AdvisorDashboard from './components/advisor/AdvisorDashboard';
import PostInformation from './components/advisor/PostInformation';
import ViewQueries from './components/advisor/ViewQueries';

import './App.css';

function AppRoutes() {
  const { userData, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={!userData ? <Login /> : <Navigate to={`/${userData.role}/dashboard`} />} />
          <Route path="/register" element={!userData ? <Register /> : <Navigate to={`/${userData.role}/dashboard`} />} />
          
          {/* User Routes */}
          <Route path="/user/dashboard" element={<ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>} />
          <Route path="/user/categories" element={<ProtectedRoute role="user"><CategoryList /></ProtectedRoute>} />
          
          {/* Business People Routes */}
          <Route path="/businessPeople/dashboard" element={<ProtectedRoute role="businessPeople"><BPDashboard /></ProtectedRoute>} />
          <Route path="/businessPeople/post-idea" element={<ProtectedRoute role="businessPeople"><PostIdea /></ProtectedRoute>} />
          <Route path="/businessPeople/my-ideas" element={<ProtectedRoute role="businessPeople"><MyIdeas /></ProtectedRoute>} />
          
          {/* Investor Routes */}
          <Route path="/investor/dashboard" element={<ProtectedRoute role="investor"><InvestorDashboard /></ProtectedRoute>} />
          <Route path="/investor/view-proposals" element={<ProtectedRoute role="investor"><ViewProposals /></ProtectedRoute>} />
          <Route path="/investor/post-proposal" element={<ProtectedRoute role="investor"><PostInvestorProposal /></ProtectedRoute>} />
          <Route path="/investor/my-proposals" element={<ProtectedRoute role="investor"><MyProposals /></ProtectedRoute>} />
          
          {/* Banker Routes */}
          <Route path="/banker/dashboard" element={<ProtectedRoute role="banker"><BankerDashboard /></ProtectedRoute>} />
          <Route path="/banker/post-loan" element={<ProtectedRoute role="banker"><PostLoan /></ProtectedRoute>} />
          <Route path="/banker/my-loans" element={<ProtectedRoute role="banker"><MyLoans /></ProtectedRoute>} />
          
          {/* Advisor Routes */}
          <Route path="/advisor/dashboard" element={<ProtectedRoute role="advisor"><AdvisorDashboard /></ProtectedRoute>} />
          <Route path="/advisor/post-information" element={<ProtectedRoute role="advisor"><PostInformation /></ProtectedRoute>} />
          <Route path="/advisor/view-queries" element={<ProtectedRoute role="advisor"><ViewQueries /></ProtectedRoute>} />
          
          {/* Default Route */}
          <Route path="/" element={userData ? <Navigate to={`/${userData.role}/dashboard`} /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;