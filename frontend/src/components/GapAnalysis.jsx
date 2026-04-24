import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { getTranslation } from '../translations'
import './GapAnalysis.css'

function GapAnalysis({ language }) {
    const { candidateId, internshipId } = useParams()
    const t = (key) => getTranslation(language, key)

    const [analysis, setAnalysis] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchGapAnalysis()
    }, [candidateId, internshipId])

    const fetchGapAnalysis = async () => {
        try {
            const response = await axios.get(`/api/gap-analysis/${candidateId}/${internshipId}`)
            setAnalysis(response.data)
        } catch (err) {
            setError('Error fetching gap analysis')
            console.error('Gap analysis error:', err)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="gap-analysis-page">
                <div className="container">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>{t('loading')}</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error || !analysis) {
        return (
            <div className="gap-analysis-page">
                <div className="container">
                    <div className="error-state">
                        <p>{error}</p>
                        <Link to="/recommendations" className="btn btn-primary">
                            {t('back')}
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="gap-analysis-page">
            <div className="container">
                <div className="gap-analysis-container fade-in">
                    <Link to="/recommendations" className="back-link">
                        ← {t('back')}
                    </Link>

                    <h1 className="page-title">{t('skillsGap')}</h1>
                    <h2 className="internship-title">{analysis.internship_title}</h2>

                    <div className="match-overview">
                        <div className="match-circle">
                            <svg viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="none"
                                    stroke="url(#gradient)"
                                    strokeWidth="10"
                                    strokeDasharray={`${analysis.match_percentage * 2.827} 282.7`}
                                    strokeLinecap="round"
                                    transform="rotate(-90 50 50)"
                                />
                                <defs>
                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="var(--primary)" />
                                        <stop offset="100%" stopColor="var(--accent)" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="match-text">
                                <span className="percentage">{analysis.match_percentage}%</span>
                                <span className="label">Match</span>
                            </div>
                        </div>
                    </div>

                    <div className="skills-sections">
                        <div className="skills-section matching">
                            <h3>
                                <span className="icon">✓</span>
                                {t('matchingSkills')} ({analysis.matching_skills.length})
                            </h3>
                            <div className="skills-list">
                                {analysis.matching_skills.map(skill => (
                                    <span key={skill} className="badge badge-success">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {analysis.missing_skills.length > 0 && (
                            <div className="skills-section missing">
                                <h3>
                                    <span className="icon">⚠</span>
                                    {t('missingSkills')} ({analysis.missing_skills.length})
                                </h3>
                                <div className="skills-list">
                                    {analysis.missing_skills.map(skill => (
                                        <span key={skill} className="badge badge-warning">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {analysis.recommendations.length > 0 && (
                        <div className="recommendations-section">
                            <h3>Recommendations</h3>
                            <ul className="recommendations-list">
                                {analysis.recommendations.map((rec, index) => (
                                    <li key={index}>{rec}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="actions">
                        <Link to="/recommendations" className="btn btn-outline">
                            View Other Internships
                        </Link>
                        <button className="btn btn-primary">
                            Apply Anyway
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default GapAnalysis
