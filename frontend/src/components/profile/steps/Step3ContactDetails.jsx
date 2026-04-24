import { useState } from 'react';
import './ProfileSteps.css';
import ContactPhoneIcon from '@mui/icons-material/ContactPhone';
import EmailIcon from '@mui/icons-material/Email';
import HomeIcon from '@mui/icons-material/Home';

function Step3ContactDetails({ data, onUpdate, onNext, onPrevious }) {
    const [formData, setFormData] = useState({
        mobile: data.mobile || data.email || '', // Pre-fill from auth if available
        email: data.email || '',
        permanentAddress: data.permanentAddress || '',
        currentAddress: data.currentAddress || '',
        sameAsAbove: false,
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'sameAsAbove' && checked) {
            setFormData(prev => ({
                ...prev,
                currentAddress: prev.permanentAddress
            }));
        }

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.mobile || !/^[6-9]\d{9}$/.test(formData.mobile)) {
            newErrors.mobile = 'Enter a valid 10-digit India mobile number';
        }

        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Enter a valid email address';
        }

        if (!formData.permanentAddress || formData.permanentAddress.trim().length < 10) {
            newErrors.permanentAddress = 'Permanent address must be at least 10 characters';
        }

        if (!formData.currentAddress || formData.currentAddress.trim().length < 10) {
            newErrors.currentAddress = 'Current address must be at least 10 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const { sameAsAbove, ...dataToSave } = formData;
            onUpdate(dataToSave);
            onNext();
        }
    };

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large">
                    <ContactPhoneIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Contact Details</h2>
                <p>Provide your contact information for communication</p>
            </div>

            <form onSubmit={handleSubmit} className="step-form">
                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">
                            <ContactPhoneIcon className="label-icon" />
                            Mobile Number <span className="required">*</span>
                        </label>
                        <input
                            type="tel"
                            name="mobile"
                            value={formData.mobile}
                            onChange={handleChange}
                            className={`form-input ${errors.mobile ? 'error' : ''}`}
                            placeholder="10-digit mobile number"
                            maxLength={10}
                        />
                        {errors.mobile && <span className="error-message">{errors.mobile}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            <EmailIcon className="label-icon" />
                            Email Address <span className="required">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="your.email@example.com"
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <HomeIcon className="label-icon" />
                        Permanent Address <span className="required">*</span>
                    </label>
                    <textarea
                        name="permanentAddress"
                        value={formData.permanentAddress}
                        onChange={handleChange}
                        className={`form-input ${errors.permanentAddress ? 'error' : ''}`}
                        placeholder="House No., Street, Locality, City, State, PIN"
                        rows={3}
                    />
                    {errors.permanentAddress && <span className="error-message">{errors.permanentAddress}</span>}
                </div>

                <div className="form-group">
                    <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
                        <input
                            type="checkbox"
                            name="sameAsAbove"
                            checked={formData.sameAsAbove}
                            onChange={handleChange}
                        />
                        <span>Current address is same as permanent address</span>
                    </label>

                    <label className="form-label">
                        <HomeIcon className="label-icon" />
                        Current Address <span className="required">*</span>
                    </label>
                    <textarea
                        name="currentAddress"
                        value={formData.currentAddress}
                        onChange={handleChange}
                        className={`form-input ${errors.currentAddress ? 'error' : ''}`}
                        placeholder="House No., Street, Locality, City, State, PIN"
                        rows={3}
                        disabled={formData.sameAsAbove}
                    />
                    {errors.currentAddress && <span className="error-message">{errors.currentAddress}</span>}
                </div>

                <div className="form-actions">
                    <button type="button" onClick={onPrevious} className="btn btn-secondary-outline">
                        ← Previous
                    </button>
                    <button type="submit" className="btn btn-primary btn-large">
                        Save & Continue →
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Step3ContactDetails;
