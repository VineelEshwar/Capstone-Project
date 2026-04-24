import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI, applicationsAPI } from '../utils/api';
import './Dashboard.css';

// Professional Material Icons for Government Portal
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import DescriptionIcon from '@mui/icons-material/Description';
import BarChartIcon from '@mui/icons-material/BarChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';

function Dashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState({});  // Track which internship is being applied to
    const [appliedStatus, setAppliedStatus] = useState({});  // Track applied internships

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, recsRes, appsRes] = await Promise.all([
                dashboardAPI.getStats(),
                dashboardAPI.getRecommendations(),
                applicationsAPI.getAll().catch(() => ({ data: [] }))  // Get user's applications
            ]);

            setStats(statsRes.data);
            setRecommendations(recsRes.data.recommendations || []);

            // Mark already applied internships
            const appliedInternshipIds = {};
            if (appsRes.data && Array.isArray(appsRes.data)) {
                appsRes.data.forEach(app => {
                    appliedInternshipIds[app.internship_id] = true;
                });
                console.log('Loaded applied internships:', appliedInternshipIds);
            }
            setAppliedStatus(appliedInternshipIds);

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (internshipId, internshipTitle) => {
        // Check if already applied
        if (appliedStatus[internshipId]) {
            alert('You have already applied to this internship!');
            return;
        }

        setApplying(prev => ({ ...prev, [internshipId]: true }));

        try {
            await applicationsAPI.apply(internshipId);

            // Mark as applied
            setAppliedStatus(prev => ({ ...prev, [internshipId]: true }));

            // Show success message
            alert(`✅ Successfully applied to ${internshipTitle}!\n\nYou can view your application in the Applications page.`);

            // Refresh stats to update applied count
            const statsRes = await dashboardAPI.getStats();
            setStats(statsRes.data);

        } catch (error) {
            console.error('Error applying to internship:', error);
            const errorMsg = error.response?.data?.detail || 'Failed to apply to internship';
            alert(`❌ ${errorMsg}`);
        } finally {
            setApplying(prev => ({ ...prev, [internshipId]: false }));
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Welcome back! Here's your personalized overview</p>
                </div>
                <button
                    className="cta-button"
                    onClick={() => navigate('/profile-entry')}
                >
                    <RocketLaunchIcon />
                    Fill Details & Find Internships
                </button>
            </div>

            {/* Overview Cards */}
            <div className="overview-cards">
                <div className="overview-card">
                    <div className="card-icon" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' }}>
                        <WorkspacePremiumIcon style={{ fontSize: '2rem', color: 'white' }} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{stats?.recommended_count || 0}</div>
                        <div className="card-label">Recommended Internships</div>
                        <div className="card-subtitle">Matched for your profile</div>
                    </div>
                </div>

                <div className="overview-card">
                    <div className="card-icon" style={{ background: 'linear-gradient(135deg, var(--secondary) 0%, var(--secondary-dark) 100%)' }}>
                        <DescriptionIcon style={{ fontSize: '2rem', color: 'white' }} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{stats?.applied_count || 0}</div>
                        <div className="card-label">Applied Internships</div>
                        <div className="card-progress">
                            <div className="progress">
                                <div className="progress-bar" style={{ width: '65%' }}></div>
                            </div>
                            <span className="progress-text">65% response rate</span>
                        </div>
                    </div>
                </div>

                <div className="overview-card">
                    <div className="card-icon" style={{ background: 'linear-gradient(135deg, var(--info) 0%, #0ea5e9 100%)' }}>
                        <BarChartIcon style={{ fontSize: '2rem', color: 'white' }} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{stats?.skill_match_score || 0}%</div>
                        <div className="card-label">Skill Match Score</div>
                        <div className="circular-progress">
                            <svg viewBox="0 0 36 36" className="circular-chart">
                                <path
                                    className="circle-bg"
                                    d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                    className="circle"
                                    strokeDasharray={`${stats?.skill_match_score || 0}, 100`}
                                    d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="overview-card">
                    <div className="card-icon" style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)' }}>
                        <TrendingUpIcon style={{ fontSize: '2rem', color: 'white' }} />
                    </div>
                    <div className="card-content">
                        <div className="card-value">{stats?.placement_probability || 'Low'}</div>
                        <div className="card-label">Placement Probability</div>
                        <div className={`probability-badge ${stats?.placement_probability?.toLowerCase()}`}>
                            {stats?.placement_probability || 'Low'}
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Recommendation Panel */}
            <div className="ai-recommendation-section">
                <h2>AI Recommended For You</h2>
                <p className="section-subtitle">Top matches based on your skills and interests</p>

                <div className="recommendation-grid">
                    {recommendations.length > 0 ? (
                        recommendations.map((rec, index) => (
                            <div key={index} className="recommendation-item">
                                <div className="recommendation-left">
                                    <h3>{rec.internship.title}</h3>
                                    <p className="company">{rec.internship.company}</p>
                                    <div className="internship-meta">
                                        <span>📍 {rec.internship.location}</span>
                                        <span>⏱️ {rec.internship.duration_months} months</span>
                                        <span>💰 ₹{rec.internship.stipend.toLocaleString()}/mo</span>
                                    </div>
                                    <div className="match-score-bar">
                                        <div className="match-label">Match Score: {rec.internship.match_score} pts</div>
                                        <div className="progress">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${Math.min(100, (rec.internship.match_score / 50) * 100)}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="recommendation-right">
                                    <h4>Why Recommended?</h4>
                                    <div className="explanation-items">
                                        <div className="explanation-item">
                                            <span className="explanation-icon">✓</span>
                                            <span>{rec.explanation.skill_match}</span>
                                        </div>
                                        <div className="explanation-item">
                                            <span className="explanation-icon">🎓</span>
                                            <span>{rec.explanation.education_match}</span>
                                        </div>
                                        <div className="explanation-item">
                                            <span className="explanation-icon">📍</span>
                                            <span>{rec.explanation.location_match}</span>
                                        </div>
                                        <div className="explanation-item">
                                            <span className="explanation-icon">📈</span>
                                            <span>{rec.explanation.success_rate}</span>
                                        </div>
                                    </div>
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleApply(rec.internship.internship_id, rec.internship.title)}
                                        disabled={applying[rec.internship.internship_id] || appliedStatus[rec.internship.internship_id]}
                                    >
                                        {applying[rec.internship.internship_id]
                                            ? 'Applying...'
                                            : appliedStatus[rec.internship.internship_id]
                                                ? '✓ Applied'
                                                : 'Apply Now'}
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-state">
                            <p>Complete your profile to get personalized recommendations</p>
                            <button
                                className="btn btn-primary"
                                onClick={() => window.location.href = '/profile-completion'}
                            >
                                Complete Profile
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-section">
                <div className="chart-card">
                    <h3>Skills Overview</h3>
                    <p className="chart-subtitle">Your skills vs market demand</p>
                    <div className="chart-placeholder">
                        <div className="chart-bar" style={{ height: '80%', background: '#2A61F2' }}>
                            <span>Your Skills</span>
                        </div>
                        <div className="chart-bar" style={{ height: '60%', background: '#16A34A' }}>
                            <span>Required</span>
                        </div>
                    </div>
                </div>

                <div className="chart-card">
                    <h3>Application Trend</h3>
                    <p className="chart-subtitle">Last 6 months</p>
                    <div className="chart-placeholder">
                        <div className="trend-line">
                            <span className="trend-point" style={{ left: '10%', bottom: '20%' }}></span>
                            <span className="trend-point" style={{ left: '30%', bottom: '40%' }}></span>
                            <span className="trend-point" style={{ left: '50%', bottom: '35%' }}></span>
                            <span className="trend-point" style={{ left: '70%', bottom: '60%' }}></span>
                            <span className="trend-point" style={{ left: '90%', bottom: '75%' }}></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Applications */}
            <div className="recent-applications">
                <h2>Recent Applications</h2>
                <div className="applications-table">
                    <div className="table-header">
                        <div>Internship</div>
                        <div>Organization</div>
                        <div>Status</div>
                        <div>Date</div>
                    </div>
                    <div className="table-body">
                        <div className="empty-state-small">
                            <p>No applications yet. Start applying to internships!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
