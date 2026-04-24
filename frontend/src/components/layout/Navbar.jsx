import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/signin');
    };

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <div className="navbar-left">
                    <h1 className="navbar-title">PM Internship Scheme – AI Portal</h1>
                </div>

                <div className="navbar-center">
                    <div className="search-bar">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search internships or skills..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                <div className="navbar-right">
                    <button className="notification-btn">
                        <span className="notification-icon">🔔</span>
                        <span className="notification-badge">3</span>
                    </button>

                    <div className="user-menu">
                        <button
                            className="user-avatar"
                            onClick={() => setShowDropdown(!showDropdown)}
                        >
                            <span className="avatar-text">
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                        </button>

                        {showDropdown && (
                            <div className="user-dropdown">
                                <div className="dropdown-header">
                                    <div className="dropdown-name">{user?.name}</div>
                                    <div className="dropdown-email">{user?.email}</div>
                                </div>
                                <div className="dropdown-divider"></div>
                                <button className="dropdown-item" onClick={() => navigate('/settings')}>
                                    <span>⚙️</span>
                                    Settings
                                </button>
                                <button className="dropdown-item" onClick={handleLogout}>
                                    <span>🚪</span>
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
