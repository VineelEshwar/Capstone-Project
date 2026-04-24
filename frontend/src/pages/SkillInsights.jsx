import { useState, useEffect } from 'react';
import { dashboardAPI } from '../utils/api';
import './SkillInsights.css';

function SkillInsights() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSkillData();
    }, []);

    const fetchSkillData = async () => {
        try {
            const response = await dashboardAPI.getStats();
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching skill data:', error);
            // Mock data for demonstration
            setStats({
                skill_match_score: 78.5,
                placement_probability: 'High'
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading skill insights...</p>
            </div>
        );
    }

    const yourSkills = [
        'Python', 'JavaScript', 'React', 'Data Analysis', 'SQL',
        'Machine Learning', 'Git', 'API Development'
    ];

    const demandedSkills = [
        { name: 'Python', demand: 95 },
        { name: 'JavaScript', demand: 90 },
        { name: 'React', demand: 85 },
        { name: 'Node.js', demand: 80 },
        { name: 'SQL', demand: 75 },
        { name: 'AWS', demand: 70 },
        { name: 'Docker', demand: 65 },
        { name: 'MongoDB', demand: 60 }
    ];

    const skillGaps = [
        'AWS Cloud Services',
        'Docker & Kubernetes',
        'MongoDB',
        'TypeScript'
    ];

    const recommendations = [
        {
            title: 'AWS Certified Solutions Architect',
            provider: 'Amazon Web Services',
            duration: '3 months',
            level: 'Intermediate'
        },
        {
            title: 'Docker & Kubernetes: The Complete Guide',
            provider: 'Udemy',
            duration: '6 weeks',
            level: 'Beginner'
        },
        {
            title: 'MongoDB University',
            provider: 'MongoDB',
            duration: '4 weeks',
            level: 'Beginner'
        }
    ];

    return (
        <div className="skill-insights-page">
            <div className="page-header">
                <h1>Skill Insights</h1>
                <p>Analyze your skills and get personalized recommendations</p>
            </div>

            {/* Overall Score */}
            <div className="score-overview">
                <div className="score-card">
                    <div className="score-circle">
                        <svg viewBox="0 0 100 100" className="circular-chart">
                            <circle className="circle-bg" cx="50" cy="50" r="45"></circle>
                            <circle
                                className="circle"
                                cx="50"
                                cy="50"
                                r="45"
                                strokeDasharray={`${stats.skill_match_score * 2.83}, 283`}
                            ></circle>
                        </svg>
                        <div className="score-value">{stats.skill_match_score}%</div>
                    </div>
                    <div className="score-info">
                        <h3>Skill Match Score</h3>
                        <p>Your skills match well with market demand</p>
                        <span className={`probability-badge ${stats.placement_probability.toLowerCase()}`}>
                            {stats.placement_probability} Placement Probability
                        </span>
                    </div>
                </div>
            </div>

            {/* Your Skills */}
            <div className="skills-section">
                <h2>Your Skills</h2>
                <div className="skills-cloud">
                    {yourSkills.map(skill => (
                        <span key={skill} className="skill-badge owned">{skill}</span>
                    ))}
                </div>
            </div>

            {/* Market Demand */}
            <div className="skills-section">
                <h2>Top Demanded Skills</h2>
                <div className="demand-chart">
                    {demandedSkills.map(skill => (
                        <div key={skill.name} className="demand-bar-container">
                            <div className="demand-label">
                                <span className="skill-name">{skill.name}</span>
                                <span className="demand-value">{skill.demand}%</span>
                            </div>
                            <div className="demand-bar-bg">
                                <div
                                    className="demand-bar"
                                    style={{ width: `${skill.demand}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Skill Gaps */}
            <div className="skills-section">
                <h2>Skills to Learn</h2>
                <p className="section-subtitle">
                    These skills are in high demand and will improve your profile
                </p>
                <div className="skills-cloud">
                    {skillGaps.map(skill => (
                        <span key={skill} className="skill-badge gap">{skill}</span>
                    ))}
                </div>
            </div>

            {/* Course Recommendations */}
            <div className="skills-section">
                <h2>Recommended Courses</h2>
                <div className="courses-grid">
                    {recommendations.map((course, index) => (
                        <div key={index} className="course-card">
                            <h3>{course.title}</h3>
                            <p className="provider">{course.provider}</p>
                            <div className="course-meta">
                                <span>⏱️ {course.duration}</span>
                                <span className="level-badge">{course.level}</span>
                            </div>
                            <button className="btn btn-outline btn-sm">Learn More</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default SkillInsights;
