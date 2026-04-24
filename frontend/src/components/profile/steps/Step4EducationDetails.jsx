import { useState } from 'react';
import './ProfileSteps.css';
import SchoolIcon from '@mui/icons-material/School';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import BusinessIcon from '@mui/icons-material/Business';

function Step4EducationDetails({ data, onUpdate, onNext, onPrevious }) {
    const [formData, setFormData] = useState({
        highestQualification: data.highestQualification || data.education || '',
        university: data.university || '',
        college: data.college || '',
        branch: data.branch || '',
        yearOfPassing: data.yearOfPassing || '',
        cgpa: data.cgpa || '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.highestQualification) {
            newErrors.highestQualification = 'Please select your highest qualification';
        }
        if (!formData.university.trim()) {
            newErrors.university = 'University name is required';
        }
        if (!formData.college.trim()) {
            newErrors.college = 'College name is required';
        }
        if (!formData.branch.trim()) {
            newErrors.branch = 'Branch/discipline is required';
        }
        if (!formData.yearOfPassing) {
            newErrors.yearOfPassing = 'Year of passing is required';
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

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 10 }, (_, i) => currentYear - i + 5);

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large">
                    <SchoolIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Education Details</h2>
                <p>Tell us about your academic background</p>
            </div>

            <form onSubmit={handleSubmit} className="step-form">
                <div className="form-group">
                    <label className="form-label">
                        <SchoolIcon className="label-icon" />
                        Highest Qualification <span className="required">*</span>
                    </label>
                    <select
                        name="highestQualification"
                        value={formData.highestQualification}
                        onChange={handleChange}
                        className={`form-input ${errors.highestQualification ? 'error' : ''}`}
                    >
                        <option value="">Select Qualification</option>
                        <option value="12th/HSC">12th/HSC</option>
                        <option value="Diploma">Diploma</option>
                        <option value="B.Tech/B.E.">B.Tech/B.E.</option>
                        <option value="B.Sc">B.Sc</option>
                        <option value="B.Com">B.Com</option>
                        <option value="B.A.">B.A.</option>
                        <option value="BBA">BBA</option>
                        <option value="BCA">BCA</option>
                        <option value="M.Tech/M.E.">M.Tech/M.E.</option>
                        <option value="M.Sc">M.Sc</option>
                        <option value="MBA">MBA</option>
                        <option value="MCA">MCA</option>
                        <option value="PhD">PhD</option>
                    </select>
                    {errors.highestQualification && <span className="error-message">{errors.highestQualification}</span>}
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <BusinessIcon className="label-icon" />
                        University <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="university"
                        value={formData.university}
                        onChange={handleChange}
                        className={`form-input ${errors.university ? 'error' : ''}`}
                        placeholder="e.g., University of Delhi"
                    />
                    {errors.university && <span className="error-message">{errors.university}</span>}
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <BusinessIcon className="label-icon" />
                        College/Institute <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="college"
                        value={formData.college}
                        onChange={handleChange}
                        className={`form-input ${errors.college ? 'error' : ''}`}
                        placeholder="e.g., St. Stephen's College"
                    />
                    {errors.college && <span className="error-message">{errors.college}</span>}
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">
                            <MenuBookIcon className="label-icon" />
                            Branch/Discipline <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            name="branch"
                            value={formData.branch}
                            onChange={handleChange}
                            className={`form-input ${errors.branch ? 'error' : ''}`}
                            placeholder="e.g., Computer Science"
                        />
                        {errors.branch && <span className="error-message">{errors.branch}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            <SchoolIcon className="label-icon" />
                            Year of Passing <span className="required">*</span>
                        </label>
                        <select
                            name="yearOfPassing"
                            value={formData.yearOfPassing}
                            onChange={handleChange}
                            className={`form-input ${errors.yearOfPassing ? 'error' : ''}`}
                        >
                            <option value="">Select Year</option>
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                        {errors.yearOfPassing && <span className="error-message">{errors.yearOfPassing}</span>}
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">
                        CGPA / Percentage (Optional)
                    </label>
                    <input
                        type="text"
                        name="cgpa"
                        value={formData.cgpa}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g., 8.5 CGPA or 75%"
                    />
                    <small className="form-hint">Enter your current or final CGPA/Percentage</small>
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

export default Step4EducationDetails;
