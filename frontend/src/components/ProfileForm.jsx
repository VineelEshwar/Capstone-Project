import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { getTranslation } from '../translations'
import './ProfileForm.css'

const SECTORS = [
    "Computer Science/IT",
    "Electronics/Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Business/Management",
    "Commerce/Finance/Accounting",
    "Arts/Humanities/Literature",
    "Design/Fine Arts/Creative",
    "Media/Communication/Journalism",
    "Marketing/Sales/Digital Marketing",
    "Human Resources/Psychology",
    "Operations/Supply Chain/Logistics",
    "Other Engineering/Sciences",
]

const LOCATIONS = [
    "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Chennai",
    "Pune", "Kolkata", "Ahmedabad", "Jaipur", "Lucknow"
]

function ProfileForm({ language, setCandidateId }) {
    const navigate = useNavigate()
    const t = (key) => getTranslation(language, key)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        education: '',
        skills: [],
        parsed_skills: [],
        interests: [],
        location_preference: '',
        prefer_remote: false,
        resume_path: ''
    })

    const [resumeFile, setResumeFile] = useState(null)
    const [parsedData, setParsedData] = useState(null)
    const [availableSkills, setAvailableSkills] = useState([])
    const [loading, setLoading] = useState(false)
    const [parsingResume, setParsingResume] = useState(false)
    const [error, setError] = useState('')

    // Fetch available skills when sector is selected
    useEffect(() => {
        if (formData.interests.length > 0) {
            fetchSkillsForSectors()
        }
    }, [formData.interests])

    const fetchSkillsForSectors = async () => {
        try {
            const allSkills = new Set()
            for (const sector of formData.interests) {
                const response = await axios.get(`/api/skills/${encodeURIComponent(sector)}`)
                response.data.skills.forEach(skill => allSkills.add(skill))
            }
            setAvailableSkills(Array.from(allSkills))
        } catch (err) {
            console.error('Error fetching skills:', err)
        }
    }

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const handleSkillToggle = (skill) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.includes(skill)
                ? prev.skills.filter(s => s !== skill)
                : [...prev.skills, skill]
        }))
    }

    const handleSectorToggle = (sector) => {
        setFormData(prev => ({
            ...prev,
            interests: prev.interests.includes(sector)
                ? prev.interests.filter(s => s !== sector)
                : [...prev.interests, sector]
        }))
    }

    const handleResumeUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        setResumeFile(file)
        setParsingResume(true)
        setError('')

        const formDataUpload = new FormData()
        formDataUpload.append('file', file)

        try {
            const response = await axios.post('/api/upload-resume', formDataUpload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            const parsed = response.data.parsed_data
            setParsedData(parsed)

            // Update form with parsed data
            setFormData(prev => ({
                ...prev,
                parsed_skills: parsed.skills || [],
                education: parsed.education !== 'Not specified' ? parsed.education : prev.education,
                resume_path: file.name
            }))

        } catch (err) {
            setError('Error parsing resume. Please try again or enter details manually.')
            console.error('Resume upload error:', err)
        } finally {
            setParsingResume(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const response = await axios.post('/api/candidates', formData)
            const candidateId = response.data.id
            setCandidateId(candidateId)

            // Navigate to recommendations
            navigate('/recommendations')
        } catch (err) {
            setError('Error creating profile. Please try again.')
            console.error('Profile creation error:', err)
        } finally {
            setLoading(false)
        }
    }

    const allSkills = [...new Set([...formData.skills, ...formData.parsed_skills])]

    return (
        <div className="profile-form-page">
            <div className="container">
                <div className="form-container fade-in">
                    <h1 className="form-title">{t('createProfile')}</h1>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="profile-form">
                        {/* Personal Details */}
                        <section className="form-section">
                            <h2 className="section-title">{t('personalDetails')}</h2>

                            <div className="form-group">
                                <label className="form-label">{t('name')} *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('email')} *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="form-input"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">{t('education')} *</label>
                                <input
                                    type="text"
                                    name="education"
                                    value={formData.education}
                                    onChange={handleInputChange}
                                    className="form-input"
                                    placeholder="e.g., B.Tech Computer Science"
                                    required
                                />
                            </div>
                        </section>

                        {/* Resume Upload */}
                        <section className="form-section">
                            <h2 className="section-title">{t('uploadResume')}</h2>

                            <div className="upload-area">
                                <input
                                    type="file"
                                    id="resume-upload"
                                    accept=".pdf,.docx,.doc"
                                    onChange={handleResumeUpload}
                                    className="file-input"
                                />
                                <label htmlFor="resume-upload" className="upload-label">
                                    <div className="upload-icon">📄</div>
                                    <div className="upload-text">
                                        {resumeFile ? resumeFile.name : 'Click to upload resume (PDF or DOCX)'}
                                    </div>
                                    {parsingResume && <div className="spinner"></div>}
                                </label>
                            </div>

                            {parsedData && (
                                <div className="parsed-preview">
                                    <h3>{t('parsedSkills')}</h3>
                                    <div className="skills-list">
                                        {parsedData.skills.map(skill => (
                                            <span key={skill} className="badge badge-success">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* Sector Interests */}
                        <section className="form-section">
                            <h2 className="section-title">{t('interests')} *</h2>
                            <div className="sectors-grid">
                                {SECTORS.map(sector => (
                                    <label key={sector} className="sector-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.interests.includes(sector)}
                                            onChange={() => handleSectorToggle(sector)}
                                        />
                                        <span className="sector-label">{sector}</span>
                                    </label>
                                ))}
                            </div>
                        </section>

                        {/* Skills Selection */}
                        {availableSkills.length > 0 && (
                            <section className="form-section">
                                <h2 className="section-title">{t('manualSkills')}</h2>
                                <div className="skills-grid">
                                    {availableSkills.slice(0, 30).map(skill => (
                                        <button
                                            key={skill}
                                            type="button"
                                            className={`skill-btn ${formData.skills.includes(skill) ? 'selected' : ''}`}
                                            onClick={() => handleSkillToggle(skill)}
                                        >
                                            {skill}
                                        </button>
                                    ))}
                                </div>

                                {allSkills.length > 0 && (
                                    <div className="selected-skills">
                                        <h4>Selected Skills ({allSkills.length})</h4>
                                        <div className="skills-list">
                                            {allSkills.map(skill => (
                                                <span key={skill} className="badge">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Location Preferences */}
                        <section className="form-section">
                            <h2 className="section-title">{t('location')} *</h2>

                            <div className="form-group">
                                <select
                                    name="location_preference"
                                    value={formData.location_preference}
                                    onChange={handleInputChange}
                                    className="form-select"
                                    required
                                >
                                    <option value="">Select location</option>
                                    {LOCATIONS.map(loc => (
                                        <option key={loc} value={loc}>{loc}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-checkbox">
                                <input
                                    type="checkbox"
                                    id="remote"
                                    name="prefer_remote"
                                    checked={formData.prefer_remote}
                                    onChange={handleInputChange}
                                />
                                <label htmlFor="remote">{t('remoteWork')}</label>
                            </div>
                        </section>

                        {/* Submit Button */}
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn btn-primary btn-lg"
                                disabled={loading || formData.interests.length === 0}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner"></span>
                                        {t('loading')}
                                    </>
                                ) : (
                                    <>
                                        {t('submit')}
                                        <span>→</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ProfileForm
