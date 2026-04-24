import { useState } from 'react';
import './ProfileSteps.css';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WcIcon from '@mui/icons-material/Wc';
import CategoryIcon from '@mui/icons-material/Category';

function Step1PersonalDetails({ data, onUpdate, onNext }) {
    const [formData, setFormData] = useState({
        fullName: data.fullName || '',
        dateOfBirth: data.dateOfBirth || '',
        gender: data.gender || '',
        category: data.category || '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        } else if (formData.fullName.trim().length < 3) {
            newErrors.fullName = 'Name must be at least 3 characters';
        }

        if (!formData.dateOfBirth) {
            newErrors.dateOfBirth = 'Date of birth is required';
        } else {
            const dob = new Date(formData.dateOfBirth);
            const today = new Date();
            const age = today.getFullYear() - dob.getFullYear();
            if (age < 18 || age > 100) {
                newErrors.dateOfBirth = 'You must be between 18 and 100 years old';
            }
        }

        if (!formData.gender) {
            newErrors.gender = 'Gender is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (validate()) {
            onUpdate(formData);
            onNext();
        }
    };

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large">
                    <PersonIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Personal Details</h2>
                <p>Please provide your basic information as per your Aadhaar card</p>
            </div>

            <form onSubmit={handleSubmit} className="step-form">
                <div className="form-group">
                    <label className="form-label">
                        <PersonIcon className="label-icon" />
                        Full Name (as per Aadhaar) <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className={`form-input ${errors.fullName ? 'error' : ''}`}
                        placeholder="Enter your full name"
                    />
                    {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                    <small className="form-hint">Enter your name exactly as mentioned in Aadhaar</small>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">
                            <CalendarTodayIcon className="label-icon" />
                            Date of Birth <span className="required">*</span>
                        </label>
                        <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            className={`form-input ${errors.dateOfBirth ? 'error' : ''}`}
                            max={new Date().toISOString().split('T')[0]}
                        />
                        {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            <WcIcon className="label-icon" />
                            Gender <span className="required">*</span>
                        </label>
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className={`form-input ${errors.gender ? 'error' : ''}`}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        {errors.gender && <span className="error-message">{errors.gender}</span>}
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <CategoryIcon className="label-icon" />
                        Category (Optional)
                    </label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="form-input"
                    >
                        <option value="">Prefer not to disclose</option>
                        <option value="General">General</option>
                        <option value="OBC">OBC (Other Backward Classes)</option>
                        <option value="SC">SC (Scheduled Caste)</option>
                        <option value="ST">ST (Scheduled Tribe)</option>
                        <option value="EWS">EWS (Economically Weaker Section)</option>
                    </select>
                    <small className="form-hint">Category information helps in reservation benefits</small>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-large">
                        Save & Continue →
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Step1PersonalDetails;
