import { useState, useEffect } from 'react';
import { applicationsAPI } from '../utils/api';
import './Applications.css';

function Applications() {
    const [applications, setApplications] = useState([]);
    const [filteredApplications, setFilteredApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchApplications();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [statusFilter, applications]);

    const fetchApplications = async () => {
        try {
            const response = await applicationsAPI.getAll();
            setApplications(response.data.applications || []);
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        if (statusFilter === 'all') {
            setFilteredApplications(applications);
        } else {
            setFilteredApplications(
                applications.filter(app => app.status === statusFilter)
            );
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            applied: 'blue',
            shortlisted: 'yellow',
            selected: 'green',
            rejected: 'red'
        };
        return colors[status] || 'gray';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading applications...</p>
            </div>
        );
    }

    const statusCounts = {
        all: applications.length,
        applied: applications.filter(a => a.status === 'applied').length,
        shortlisted: applications.filter(a => a.status === 'shortlisted').length,
        selected: applications.filter(a => a.status === 'selected').length,
        rejected: applications.filter(a => a.status === 'rejected').length,
    };

    return (
        <div className="applications-page">
            <div className="page-header">
                <h1>My Applications</h1>
                <p>Track all your internship applications</p>
            </div>

            {/* Status Filters */}
            <div className="status-filters">
                <button
                    className={`status-filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('all')}
                >
                    All <span className="count">{statusCounts.all}</span>
                </button>
                <button
                    className={`status-filter-btn ${statusFilter === 'applied' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('applied')}
                >
                    Applied <span className="count">{statusCounts.applied}</span>
                </button>
                <button
                    className={`status-filter-btn ${statusFilter === 'shortlisted' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('shortlisted')}
                >
                    Shortlisted <span className="count">{statusCounts.shortlisted}</span>
                </button>
                <button
                    className={`status-filter-btn ${statusFilter === 'selected' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('selected')}
                >
                    Selected <span className="count">{statusCounts.selected}</span>
                </button>
                <button
                    className={`status-filter-btn ${statusFilter === 'rejected' ? 'active' : ''}`}
                    onClick={() => setStatusFilter('rejected')}
                >
                    Rejected <span className="count">{statusCounts.rejected}</span>
                </button>
            </div>

            {/* Applications List */}
            {filteredApplications.length > 0 ? (
                <div className="applications-grid">
                    {filteredApplications.map(application => (
                        <div key={application.id} className="application-card">
                            <div className="card-header">
                                <div>
                                    <h3>{application.internship_title}</h3>
                                    <p className="company">{application.company}</p>
                                </div>
                                <span className={`status-badge ${getStatusColor(application.status)}`}>
                                    {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                </span>
                            </div>

                            <div className="card-body">
                                <div className="info-row">
                                    <span className="label">Applied on:</span>
                                    <span className="value">{formatDate(application.applied_at)}</span>
                                </div>
                                <div className="info-row">
                                    <span className="label">Match Score:</span>
                                    <span className="value">{application.match_score.toFixed(1)} pts</span>
                                </div>
                            </div>

                            <div className="card-footer">
                                <button className="btn btn-outline btn-sm">View Details</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <h3>No applications yet</h3>
                    <p>Start applying to internships to see them here</p>
                    <button className="btn btn-primary" onClick={() => window.location.href = '/internships'}>
                        Browse Internships
                    </button>
                </div>
            )}
        </div>
    );
}

export default Applications;
