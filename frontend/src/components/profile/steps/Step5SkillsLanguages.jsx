import { useState } from 'react';
import './ProfileSteps.css';
import CodeIcon from '@mui/icons-material/Code';
import LanguageIcon from '@mui/icons-material/Language';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';

function Step5SkillsLanguages({ data, onUpdate, onNext, onPrevious }) {
    const [formData, setFormData] = useState({
        skills: data.skills || [],
        languages: data.languages || [],
        certifications: data.certifications || [],
        interests: data.interests || [],
    });

    const [skillInput, setSkillInput] = useState('');
    const [languageInput, setLanguageInput] = useState('');
    const [certInput, setCertInput] = useState('');
    const [errors, setErrors] = useState({});

    const commonSkills = [
        'Python', 'JavaScript', 'Java', 'C++', 'React', 'Node.js', 'SQL', 'HTML/CSS',
        'Data Analysis', 'Machine Learning', 'Digital Marketing', 'Content Writing',
        'Graphic Design', 'Video Editing', 'MS Excel', 'Communication'
    ];

    const commonLanguages = [
        'Hindi', 'English', 'Marathi', 'Bengali', 'Tamil', 'Telugu',
        'Gujarati', 'Kannada', 'Malayalam', 'Punjabi', 'Urdu'
    ];

    const handleAddSkill = (skill) => {
        const trimmed = skill.trim();
        if (trimmed && !formData.skills.includes(trimmed)) {
            setFormData(prev => ({
                ...prev,
                skills: [...prev.skills, trimmed]
            }));
        }
        setSkillInput('');
    };

    const handleRemoveSkill = (skill) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.filter(s => s !== skill)
        }));
    };

    const handleAddLanguage = (language) => {
        const trimmed = language.trim();
        if (trimmed && !formData.languages.includes(trimmed)) {
            setFormData(prev => ({
                ...prev,
                languages: [...prev.languages, trimmed]
            }));
        }
        setLanguageInput('');
    };

    const handleRemoveLanguage = (language) => {
        setFormData(prev => ({
            ...prev,
            languages: prev.languages.filter(l => l !== language)
        }));
    };

    const handleAddCertification = (cert) => {
        const trimmed = cert.trim();
        if (trimmed && !formData.certifications.includes(trimmed)) {
            setFormData(prev => ({
                ...prev,
                certifications: [...prev.certifications, trimmed]
            }));
        }
        setCertInput('');
    };

    const handleRemoveCertification = (cert) => {
        setFormData(prev => ({
            ...prev,
            certifications: prev.certifications.filter(c => c !== cert)
        }));
    };

    const validate = () => {
        const newErrors = {};
        if (formData.skills.length === 0) {
            newErrors.skills = 'Please add at least one skill';
        }
        if (formData.languages.length === 0) {
            newErrors.languages = 'Please add at least one language';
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
                    <CodeIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Skills & Languages</h2>
                <p>Showcase your skills and language proficiency</p>
            </div>

            <form onSubmit={handleSubmit} className="step-form">
                {/* Skills Section */}
                <div className="form-group">
                    <label className="form-label">
                        <CodeIcon className="label-icon" />
                        Skills <span className="required">*</span>
                    </label>
                    <div className="skills-input-group">
                        <input
                            type="text"
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill(skillInput))}
                            className="form-input"
                            placeholder="Type a skill and press Enter or click Add"
                        />
                        <button
                            type="button"
                            onClick={() => handleAddSkill(skillInput)}
                            className="btn btn-secondary"
                        >
                            <AddCircleOutlineIcon /> Add
                        </button>
                    </div>

                    {/* Suggested Skills */}
                    <div style={{ marginTop: 'var(--spacing-md)' }}>
                        <small style={{ color: 'var(--text-muted)' }}>Quick Add:</small>
                        <div className="suggestions-grid">
                            {commonSkills.filter(s => !formData.skills.includes(s)).slice(0, 8).map(skill => (
                                <button
                                    key={skill}
                                    type="button"
                                    onClick={() => handleAddSkill(skill)}
                                    className="suggestion-chip"
                                >
                                    {skill}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Selected Skills */}
                    {formData.skills.length > 0 && (
                        <div className="skill-tags">
                            {formData.skills.map(skill => (
                                <span key={skill} className="skill-tag">
                                    {skill}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSkill(skill)}
                                        className="skill-tag-remove"
                                    >
                                        <CancelIcon style={{ fontSize: '1rem' }} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                    {errors.skills && <span className="error-message">{errors.skills}</span>}
                </div>

                {/* Languages Section */}
                <div className="form-group">
                    <label className="form-label">
                        <LanguageIcon className="label-icon" />
                        Languages Known <span className="required">*</span>
                    </label>
                    <div className="skills-input-group">
                        <input
                            type="text"
                            value={languageInput}
                            onChange={(e) => setLanguageInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddLanguage(languageInput))}
                            className="form-input"
                            placeholder="Type a language and press Enter or click Add"
                        />
                        <button
                            type="button"
                            onClick={() => handleAddLanguage(languageInput)}
                            className="btn btn-secondary"
                        >
                            <AddCircleOutlineIcon /> Add
                        </button>
                    </div>

                    {/* Suggested Languages */}
                    <div style={{ marginTop: 'var(--spacing-md)' }}>
                        <small style={{ color: 'var(--text-muted)' }}>Quick Add:</small>
                        <div className="suggestions-grid">
                            {commonLanguages.filter(l => !formData.languages.includes(l)).slice(0, 6).map(language => (
                                <button
                                    key={language}
                                    type="button"
                                    onClick={() => handleAddLanguage(language)}
                                    className="suggestion-chip"
                                >
                                    {language}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Selected Languages */}
                    {formData.languages.length > 0 && (
                        <div className="skill-tags">
                            {formData.languages.map(language => (
                                <span key={language} className="skill-tag">
                                    {language}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveLanguage(language)}
                                        className="skill-tag-remove"
                                    >
                                        <CancelIcon style={{ fontSize: '1rem' }} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                    {errors.languages && <span className="error-message">{errors.languages}</span>}
                </div>

                {/* Certifications (Optional) */}
                <div className="form-group">
                    <label className="form-label">
                        Certifications (Optional)
                    </label>
                    <div className="skills-input-group">
                        <input
                            type="text"
                            value={certInput}
                            onChange={(e) => setCertInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCertification(certInput))}
                            className="form-input"
                            placeholder="e.g., Google Analytics, AWS Certified"
                        />
                        <button
                            type="button"
                            onClick={() => handleAddCertification(certInput)}
                            className="btn btn-secondary"
                        >
                            <AddCircleOutlineIcon /> Add
                        </button>
                    </div>

                    {formData.certifications.length > 0 && (
                        <div className="skill-tags">
                            {formData.certifications.map(cert => (
                                <span key={cert} className="skill-tag" style={{ background: 'var(--secondary)' }}>
                                    {cert}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveCertification(cert)}
                                        className="skill-tag-remove"
                                    >
                                        <CancelIcon style={{ fontSize: '1rem' }} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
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

export default Step5SkillsLanguages;
