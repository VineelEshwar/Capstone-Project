import { Link } from 'react-router-dom'
import { getTranslation } from '../translations'
import './LandingPage.css'

function LandingPage({ language }) {
    const t = (key) => getTranslation(language, key)

    return (
        <div className="landing-page">
            <div className="hero-section">
                <div className="container">
                    <div className="hero-content fade-in">
                        <h1 className="hero-title">
                            {t('appTitle')}
                        </h1>
                        <p className="hero-subtitle">
                            {t('subtitle')}
                        </p>
                        <p className="hero-description">
                            AI-powered recommendations to match your skills with the perfect internship opportunity
                        </p>

                        <div className="hero-actions">
                            <Link to="/profile" className="btn btn-primary btn-lg">
                                {t('getStarted')}
                                <span>→</span>
                            </Link>
                        </div>

                        <div className="features-grid">
                            <div className="feature-card">
                                <div className="feature-icon">🎯</div>
                                <h3>Smart Matching</h3>
                                <p>AI-based recommendations tailored to your skills and interests</p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">📄</div>
                                <h3>Resume Parsing</h3>
                                <p>Automatically extract skills from your resume</p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">📊</div>
                                <h3>Skills Gap Analysis</h3>
                                <p>See what skills you need to improve your chances</p>
                            </div>

                            <div className="feature-card">
                                <div className="feature-icon">🌍</div>
                                <h3>Multi-language</h3>
                                <p>Available in English, Hindi, and Kannada</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LandingPage
