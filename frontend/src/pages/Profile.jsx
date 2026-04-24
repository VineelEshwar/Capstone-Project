import { useState } from 'react';
import { useProfile } from '../context/ProfileContext';
import './Profile.css';

// Material Icons
import PersonIcon from '@mui/icons-material/Person';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function Profile() {
    const { profileData, updateProfileData, calculateCompletionPercentage } = useProfile();

    const [profilePhoto, setProfilePhoto] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({
        fullName: profileData.fullName || '',
        mobile: profileData.mobile || '',
        email: profileData.email || ''
    });

    const completionPercentage = calculateCompletionPercentage();

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert('Photo size must be less than 2MB');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePhoto(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = () => {
        setEditMode(true);
        setEditData({
            fullName: profileData.fullName || '',
            mobile: profileData.mobile || '',
            email: profileData.email || ''
        });
    };

    const handleSave = () => {
        // Update profile context
        Object.entries(editData).forEach(([key, value]) => {
            updateProfileData(key, value);
        });
        setEditMode(false);
        alert('✅ Profile updated successfully!');
    };

    const handleCancel = () => {
        setEditMode(false);
        setEditData({
            fullName: profileData.fullName || '',
            mobile: profileData.mobile || '',
            email: profileData.email || ''
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="profile-page">
            {/* Profile Header */}
            <div className="profile-header">
                <h1>My Profile</h1>
                <p>Manage your personal information and settings</p>
            </div>

            {/* Profile Completion Progress */}
            <div className="completion-card">
                <div className="completion-header">
                    <h3>Profile Completion</h3>
                    <span className={`completion-percentage ${completionPercentage === 100 ? 'complete' : ''}`}>
                        {completionPercentage}%
                    </span>
                </div>
                <div className="progress-bar-container">
                    <div
                        className={`progress-bar-fill ${completionPercentage === 100 ? 'complete' : ''}`}
                        style={{ width: `${completionPercentage}%` }}
                    ></div>
                </div>
                {completionPercentage === 100 ? (
                    <div className="completion-message complete">
                        <CheckCircleIcon /> Profile 100% Complete! You're ready to apply for internships.
                    </div>
                ) : (
                    <div className="completion-message">
                        {Math.round((100 - completionPercentage) / 14.28)} more steps to complete your profile
                    </div>
                )}
            </div>

            {/* Profile Photo Section */}
            <div className="profile-section photo-section">
                <h2><CameraAltIcon /> Profile Photo</h2>
                <div className="photo-upload-container">
                    <div className="photo-preview">
                        {profilePhoto ? (
                            <img src={profilePhoto} alt="Profile" className="profile-photo" />
                        ) : (
                            <div className="photo-placeholder">
                                <PersonIcon />
                            </div>
                        )}
                    </div>
                    <div className="photo-upload-actions">
                        <label htmlFor="photo-upload" className="btn btn-primary">
                            <CameraAltIcon /> Upload Photo
                        </label>
                        <input
                            type="file"
                            id="photo-upload"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            style={{ display: 'none' }}
                        />
                        <small>JPG, PNG or GIF (Max 2MB)</small>
                    </div>
                </div>
            </div>

            {/* Personal Information Section */}
            <div className="profile-section">
                <div className="section-header">
                    <h2><PersonIcon /> Personal Information</h2>
                    {!editMode ? (
                        <button className="btn btn-secondary" onClick={handleEdit}>
                            <EditIcon /> Edit
                        </button>
                    ) : (
                        <div className="edit-actions">
                            <button className="btn btn-accent" onClick={handleSave}>
                                <SaveIcon /> Save
                            </button>
                            <button className="btn btn-secondary-outline" onClick={handleCancel}>
                                <CancelIcon /> Cancel
                            </button>
                        </div>
                    )}
                </div>

                <div className="info-grid">
                    <div className="info-item">
                        <label><PersonIcon className="info-icon" /> Full Name</label>
                        {editMode ? (
                            <input
                                type="text"
                                name="fullName"
                                value={editData.fullName}
                                onChange={handleChange}
                                className="edit-input"
                                placeholder="Enter your full name"
                            />
                        ) : (
                            <div className="info-value">{profileData.fullName || 'Not set'}</div>
                        )}
                    </div>

                    <div className="info-item">
                        <label><PhoneIcon className="info-icon" /> Mobile Number</label>
                        {editMode ? (
                            <input
                                type="tel"
                                name="mobile"
                                value={editData.mobile}
                                onChange={handleChange}
                                className="edit-input"
                                placeholder="10-digit mobile number"
                                maxLength={10}
                            />
                        ) : (
                            <div className="info-value">{profileData.mobile || 'Not set'}</div>
                        )}
                    </div>

                    <div className="info-item">
                        <label><EmailIcon className="info-icon" /> Email Address</label>
                        {editMode ? (
                            <input
                                type="email"
                                name="email"
                                value={editData.email}
                                onChange={handleChange}
                                className="edit-input"
                                placeholder="your.email@example.com"
                            />
                        ) : (
                            <div className="info-value">{profileData.email || 'Not set'}</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Additional Profile Details (Read-Only) */}
            <div className="profile-section">
                <h2>Complete Profile Details</h2>
                <div className="details-grid">
                    {profileData.dateOfBirth && (
                        <div className="detail-item">
                            <span className="detail-label">Date of Birth:</span>
                            <span className="detail-value">{profileData.dateOfBirth}</span>
                        </div>
                    )}
                    {profileData.gender && (
                        <div className="detail-item">
                            <span className="detail-label">Gender:</span>
                            <span className="detail-value">{profileData.gender}</span>
                        </div>
                    )}
                    {profileData.category && (
                        <div className="detail-item">
                            <span className="detail-label">Category:</span>
                            <span className="detail-value">{profileData.category}</span>
                        </div>
                    )}
                    {profileData.highestQualification && (
                        <div className="detail-item">
                            <span className="detail-label">Education:</span>
                            <span className="detail-value">{profileData.highestQualification}</span>
                        </div>
                    )}
                    {profileData.university && (
                        <div className="detail-item">
                            <span className="detail-label">University:</span>
                            <span className="detail-value">{profileData.university}</span>
                        </div>
                    )}
                    {profileData.skills && profileData.skills.length > 0 && (
                        <div className="detail-item full-width">
                            <span className="detail-label">Skills:</span>
                            <div className="skills-display">
                                {profileData.skills.map(skill => (
                                    <span key={skill} className="skill-badge">{skill}</span>
                                ))}
                            </div>
                        </div>
                    )}
                    {profileData.languages && profileData.languages.length > 0 && (
                        <div className="detail-item full-width">
                            <span className="detail-label">Languages:</span>
                            <div className="skills-display">
                                {profileData.languages.map(lang => (
                                    <span key={lang} className="skill-badge language-badge">{lang}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Profile;
