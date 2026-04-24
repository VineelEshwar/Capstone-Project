import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

// Material Icons for professional government portal
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import BusinessIcon from '@mui/icons-material/Business';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';

function SignUp() {
    const navigate = useNavigate();
    const { signup } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false,
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        if (!formData.agreeToTerms) {
            setError('Please agree to the terms and conditions');
            return;
        }

        setLoading(true);

        const result = await signup(formData.name, formData.email, formData.password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>PM Internship Scheme</h1>
                        <p>Candidate Registration Portal</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            {error}

                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="John Doe"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Confirm Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <div className="form-checkbox-group">
                            <label className="form-checkbox">
                                <input
                                    type="checkbox"
                                    name="agreeToTerms"
                                    checked={formData.agreeToTerms}
                                    onChange={handleChange}
                                />
                                <span>
                                    I agree to the{' '}
                                    <Link to="/terms" className="inline-link">
                                        Terms and Conditions
                                    </Link>
                                </span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-small"></span>
                                    Creating account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>
                            Already have an account?{' '}
                            <Link to="/signin" className="auth-link">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="auth-illustration">
                    <h2>Join PM Internship Scheme</h2>
                    <p>Start Your Professional Journey</p>
                    <div className="illustration-stats">
                        <div className="stat-item">
                            <PersonAddIcon style={{ fontSize: '2rem', marginBottom: '0.5rem' }} />
                            <div className="stat-number">50,000+</div>
                            <div className="stat-label">Registered Candidates</div>
                        </div>
                        <div className="stat-item">
                            <BusinessIcon style={{ fontSize: '2rem', marginBottom: '0.5rem' }} />
                            <div className="stat-number">1,000+</div>
                            <div className="stat-label">Partner Organizations</div>
                        </div>
                        <div className="stat-item">
                            <AssignmentIndIcon style={{ fontSize: '2rem', marginBottom: '0.5rem' }} />
                            <div className="stat-number">95%</div>
                            <div className="stat-label">Placement Rate</div>
                        </div>
                    </div>
                    <div style={{ marginTop: 'var(--spacing-2xl)', fontSize: 'var(--font-size-sm)', opacity: 0.9 }}>
                        <strong>An initiative of</strong><br />
                        Ministry of Skill Development and Entrepreneurship<br />
                        Government of India
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SignUp;
