import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../Button/Button';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAdmin, isStoreOwner, isNormalUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMenuOpen(false);
    };

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const isActive = (path) => location.pathname === path;

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand" onClick={() => setIsMenuOpen(false)}>
                    <span className="brand-logo">⭐</span>
                    <span className="brand-text">StoreRate</span>
                </Link>

                <div className={`navbar-toggle ${isMenuOpen ? 'active' : ''}`} onClick={toggleMenu}>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                {user && (
                    <>
                        <div className={`navbar-content ${isMenuOpen ? 'active' : ''}`}>
                            <ul className="navbar-menu">
                                {isAdmin && (
                                    <>
                                        <li>
                                            <Link
                                                to="/admin/dashboard"
                                                className={`navbar-link ${isActive('/admin/dashboard') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Dashboard
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                to="/admin/users"
                                                className={`navbar-link ${isActive('/admin/users') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Users
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                to="/admin/stores"
                                                className={`navbar-link ${isActive('/admin/stores') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Stores
                                            </Link>
                                        </li>
                                    </>
                                )}

                                {isNormalUser && (
                                    <>
                                        <li>
                                            <Link
                                                to="/stores"
                                                className={`navbar-link ${isActive('/stores') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Stores
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                to="/profile"
                                                className={`navbar-link ${isActive('/profile') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Profile
                                            </Link>
                                        </li>
                                    </>
                                )}

                                {isStoreOwner && (
                                    <>
                                        <li>
                                            <Link
                                                to="/owner/dashboard"
                                                className={`navbar-link ${isActive('/owner/dashboard') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Dashboard
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                to="/profile"
                                                className={`navbar-link ${isActive('/profile') ? 'active' : ''}`}
                                                onClick={() => setIsMenuOpen(false)}
                                            >
                                                Profile
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>

                            <div className="navbar-user">
                                <div className="navbar-user-info">
                                    <div className="navbar-user-name">{user.name}</div>
                                    <div className="navbar-user-role">{user.role.replace('_', ' ')}</div>
                                </div>
                                <div className="navbar-avatar">{getInitials(user.name)}</div>
                                <Button variant="secondary" size="small" onClick={handleLogout}>
                                    Logout
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
