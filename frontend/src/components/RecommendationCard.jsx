import { Link } from 'react-router-dom'
import { getTranslation } from '../translations'
import './RecommendationCard.css'

function RecommendationCard({ recommendation, candidateId, language, index, onApply, applying, applied }) {
    const t = (key) => getTranslation(language, key)

    const {
        internship_id,
        title,
        company,
        sector,
        location,
        is_remote,
        duration_months,
        stipend,
        match_score,
        matching_skills,
        missing_skills
    } = recommendation

    const matchPercentage = Math.min(100, Math.round((match_score / 50) * 100))

    const handleApplyClick = () => {
        if (onApply) {
            onApply(internship_id, title);
        }
    };

    return (
        <div className="recommendation-card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="card-badge">
                <span className="match-score">{match_score} pts</span>
            </div>

            <div className="card-content">
                <h3 className="internship-title">{title}</h3>
                <p className="company-name">{company}</p>
                <p className="sector-tag">{sector}</p>

                <div className="internship-details">
                    <div className="detail-item">
                        <span className="icon">📍</span>
                        <span>{location}</span>
                    </div>
                    <div className="detail-item">
                        <span className="icon">{is_remote ? '💻' : '🏢'}</span>
                        <span>{is_remote ? t('remote') : t('onSite')}</span>
                    </div>
                    <div className="detail-item">
                        <span className="icon">⏱️</span>
                        <span>{duration_months} {t('months')}</span>
                    </div>
                    <div className="detail-item">
                        <span className="icon">💰</span>
                        <span>₹{stipend.toLocaleString()}/{t('perMonth')}</span>
                    </div>
                </div>

                <div className="match-progress">
                    <div className="progress-header">
                        <span>{t('matchScore')}</span>
                        <span className="percentage">{matchPercentage}%</span>
                    </div>
                    <div className="progress">
                        <div
                            className="progress-bar"
                            style={{ width: `${matchPercentage}%` }}
                        ></div>
                    </div>
                </div>

                <div className="skills-summary">
                    <div className="skills-row">
                        <span className="skills-label text-success">✓ {matching_skills.length} {t('matchingSkills')}</span>
                    </div>
                    {missing_skills.length > 0 && (
                        <div className="skills-row">
                            <span className="skills-label text-warning">⚠ {missing_skills.length} {t('missingSkills')}</span>
                        </div>
                    )}
                </div>

                <div className="card-actions">
                    <Link
                        to={`/gap-analysis/${candidateId}/${internship_id}`}
                        className="btn btn-outline"
                    >
                        {t('skillsGap')}
                    </Link>
                    <button
                        className="btn btn-primary"
                        onClick={handleApplyClick}
                        disabled={applying || applied}
                    >
                        {applying ? t('applying') || 'Applying...' : applied ? '✓ ' + (t('applied') || 'Applied') : t('apply')}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default RecommendationCard
