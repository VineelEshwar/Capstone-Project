import { NavLink } from 'react-router-dom';
import './Sidebar.css';

// Material Icons for professional government portal navigation
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

function Sidebar() {
    const menuItems = [
        { path: '/', icon: HomeOutlinedIcon, label: 'Dashboard' },
        { path: '/profile', icon: PersonOutlineIcon, label: 'My Profile' },
        { path: '/internships', icon: WorkOutlineOutlinedIcon, label: 'Internships' },
        { path: '/applications', icon: DescriptionOutlinedIcon, label: 'Applications' },
        { path: '/skills', icon: AssessmentOutlinedIcon, label: 'Skill Insights' },
        { path: '/settings', icon: SettingsOutlinedIcon, label: 'Settings' },
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <span className="logo-icon">☸</span>
                    <span className="logo-text">PM Internship</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) => {
                    const IconComponent = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <IconComponent className="link-icon" style={{ fontSize: '1.25rem' }} />
                            <span className="link-label">{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                <div className="footer-info">
                    <p className="footer-text">Government of India</p>
                    <p className="footer-subtext">PM Internship Scheme</p>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
