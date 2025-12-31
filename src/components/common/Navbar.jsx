import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/auth.service';
import logger from '../../services/logger.service';
import '../../styles/components/Navbar.css';

const Navbar = () => {
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/login');
    } catch (error) {
      logger.error('Logout error', { error: error.message });
    }
  };

  const getNavigationLinks = () => {
    if (!userData) return [];

    const links = {
      user: [
        { path: '/user/dashboard', label: 'Dashboard' },
        { path: '/user/categories', label: 'Categories' }
      ],
      businessPeople: [
        { path: '/businessPeople/dashboard', label: 'Dashboard' },
        { path: '/businessPeople/post-idea', label: 'Post Idea' },
        { path: '/businessPeople/my-ideas', label: 'My Ideas' }
      ],
      investor: [
        { path: '/investor/dashboard', label: 'Dashboard' },
        { path: '/investor/view-proposals', label: 'View Proposals' },
        { path: '/investor/post-proposal', label: 'Post Proposal' },
        { path: '/investor/my-proposals', label: 'My Proposals' }
      ],
      banker: [
        { path: '/banker/dashboard', label: 'Dashboard' },
        { path: '/banker/post-loan', label: 'Post Loan' },
        { path: '/banker/my-loans', label: 'My Loans' }
      ],
      advisor: [
        { path: '/advisor/dashboard', label: 'Dashboard' },
        { path: '/advisor/post-information', label: 'Post Information' },
        { path: '/advisor/view-queries', label: 'View Queries' }
      ]
    };

    return links[userData.role] || [];
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Bridge Platform
        </Link>

        {currentUser && (
          <>
            <button
              className="navbar-toggle"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <ul className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
              {getNavigationLinks().map((link) => (
                <li key={link.path} className="navbar-item">
                  <Link
                    to={link.path}
                    className="navbar-link"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="navbar-item navbar-user">
                <span className="navbar-username">{userData?.name}</span>
                <button onClick={handleLogout} className="navbar-logout">
                  Logout
                </button>
              </li>
            </ul>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;