import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { getTranslation } from '../translations'
import RecommendationCard from './RecommendationCard'
import './Recommendations.css'

function Recommendations({ language, candidateId }) {
    const navigate = useNavigate()
    const t = (key) => getTranslation(language, key)

    const [recommendations, setRecommendations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!candidateId) {
            navigate('/profile')
            return
        }

        fetchRecommendations()
    }, [candidateId])

    const fetchRecommendations = async () => {
        try {
            const response = await axios.post('/api/recommendations', {
                candidate_id: candidateId
            })
            setRecommendations(response.data.recommendations)
        } catch (err) {
            setError('Error fetching recommendations')
            console.error('Recommendations error:', err)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="recommendations-page">
                <div className="container">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>{t('loading')}</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="recommendations-page">
                <div className="container">
                    <div className="error-state">
                        <p>{error}</p>
                        <Link to="/profile" className="btn btn-primary">
                            {t('back')}
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="recommendations-page">
            <div className="container">
                <div className="recommendations-header fade-in">
                    <h1>{t('recommendations')}</h1>
                    <p className="subtitle">
                        Found {recommendations.length} internships matching your profile
                    </p>
                </div>

                {recommendations.length === 0 ? (
                    <div className="no-results">
                        <p>{t('noResults')}</p>
                        <Link to="/profile" className="btn btn-primary">
                            Update Profile
                        </Link>
                    </div>
                ) : (
                    <div className="recommendations-grid">
                        {recommendations.map((rec, index) => (
                            <RecommendationCard
                                key={rec.internship_id}
                                recommendation={rec}
                                candidateId={candidateId}
                                language={language}
                                index={index}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Recommendations
