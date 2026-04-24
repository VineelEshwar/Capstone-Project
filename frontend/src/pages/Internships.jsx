import { useState, useEffect } from 'react';
import { internshipsAPI, applicationsAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import './Internships.css';

function Internships() {
    const navigate = useNavigate();
    const [internships, setInternships] = useState([]);
    const [filteredInternships, setFilteredInternships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sectors, setSectors] = useState([]);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSector, setSelectedSector] = useState('');
    const [selectedLocation, setSelectedLocation] = useState('');
    const [remoteOnly, setRemoteOnly] = useState(false);
    const [minStipend, setMinStipend] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [searchQuery, selectedSector, selectedLocation, remoteOnly, minStipend, internships]);

    const fetchData = async () => {
        try {
            const [internshipsRes, sectorsRes] = await Promise.all([
                internshipsAPI.getAll(),
                internshipsAPI.getSectors()
            ]);

            setInternships(internshipsRes.data.internships || []);
            setSectors(sectorsRes.data.sectors || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...internships];

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(int =>
                int.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                int.company.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Sector filter
        if (selectedSector) {
            filtered = filtered.filter(int => int.sector === selectedSector);
        }

        // Location filter
        if (selectedLocation) {
            filtered = filtered.filter(int => int.location === selectedLocation);
        }

        // Remote filter
        if (remoteOnly) {
            filtered = filtered.filter(int => int.is_remote);
        }

        // Stipend filter
        if (minStipend > 0) {
            filtered = filtered.filter(int => int.stipend >= minStipend);
        }

        setFilteredInternships(filtered);
    };

    const handleApply = async (internshipId) => {
        try {
            await applicationsAPI.apply(internshipId);
            alert('Application submitted successfully!');
        } catch (error) {
            if (error.response?.status === 400) {
                alert(error.response.data.detail);
            } else {
                alert('Failed to apply. Please complete your profile first.');
            }
        }
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedSector('');
        setSelectedLocation('');
        setRemoteOnly(false);
        setMinStipend(0);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading internships...</p>
            </div>
        );
    }

    const locations = [...new Set(internships.map(int => int.location))];

    return (
        <div className="internships-page">
            <div className="page-header">
                <h1>Browse Internships</h1>
                <p>Find the perfect internship opportunity for you</p>
            </div>

            <div className="internships-layout">
                {/* Filter Sidebar */}
                <aside className="filters-sidebar">
                    <div className="filters-header">
                        <h3>Filters</h3>
                        <button onClick={clearFilters} className="clear-filters-btn">
                            Clear All
                        </button>
                    </div>

                    <div className="filter-group">
                        <label>Search</label>
                        <input
                            type="text"
                            placeholder="Search by title or company..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="filter-input"
                        />
                    </div>

                    <div className="filter-group">
                        <label>Sector</label>
                        <select
                            value={selectedSector}
                            onChange={(e) => setSelectedSector(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">All Sectors</option>
                            {sectors.map(sector => (
                                <option key={sector} value={sector}>{sector}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Location</label>
                        <select
                            value={selectedLocation}
                            onChange={(e) => setSelectedLocation(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">All Locations</option>
                            {locations.map(location => (
                                <option key={location} value={location}>{location}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={remoteOnly}
                                onChange={(e) => setRemoteOnly(e.target.checked)}
                            />
                            <span>Remote Only</span>
                        </label>
                    </div>

                    <div className="filter-group">
                        <label>Minimum Stipend (₹/month)</label>
                        <input
                            type="number"
                            value={minStipend}
                            onChange={(e) => setMinStipend(Number(e.target.value))}
                            className="filter-input"
                            placeholder="0"
                            min="0"
                            step="1000"
                        />
                    </div>
                </aside>

                {/* Internships Grid */}
                <div className="internships-content">
                    <div className="results-header">
                        <p className="results-count">
                            {filteredInternships.length} internship{filteredInternships.length !== 1 ? 's' : ''} found
                        </p>
                    </div>

                    {filteredInternships.length > 0 ? (
                        <div className="internships-grid">
                            {filteredInternships.map(internship => (
                                <div key={internship._id} className="internship-card">
                                    <div className="card-header">
                                        <h3>{internship.title}</h3>
                                        <span className="company-name">{internship.company}</span>
                                    </div>

                                    <div className="card-meta">
                                        <span className="meta-item">
                                            📍 {internship.location}
                                            {internship.is_remote && <span className="remote-badge">Remote</span>}
                                        </span>
                                        <span className="meta-item">⏱️ {internship.duration_months} months</span>
                                        <span className="meta-item">💰 ₹{internship.stipend.toLocaleString()}/mo</span>
                                    </div>

                                    <p className="card-description">
                                        {internship.description.substring(0, 120)}...
                                    </p>

                                    <div className="card-skills">
                                        {internship.required_skills.slice(0, 3).map(skill => (
                                            <span key={skill} className="skill-tag">{skill}</span>
                                        ))}
                                        {internship.required_skills.length > 3 && (
                                            <span className="skill-tag more">+{internship.required_skills.length - 3}</span>
                                        )}
                                    </div>

                                    <div className="card-actions">
                                        <button
                                            onClick={() => handleApply(internship._id)}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>No internships found matching your filters</p>
                            <button onClick={clearFilters} className="btn btn-primary">
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Internships;
