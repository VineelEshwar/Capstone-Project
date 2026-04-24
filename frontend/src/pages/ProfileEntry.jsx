import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import { candidatesAPI } from '../utils/api';
import './ProfileEntry.css';

// Material Icons
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import EditNoteIcon from '@mui/icons-material/EditNote';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PersonIcon from '@mui/icons-material/Person';
import SchoolIcon from '@mui/icons-material/School';
import CodeIcon from '@mui/icons-material/Code';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FingerprintIcon from '@mui/icons-material/Fingerprint';

function ProfileEntry() {
    const navigate = useNavigate();
    const { updateMultipleFields } = useProfile();
    const [selectedOption, setSelectedOption] = useState(null);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    // Manual form state
    const [formData, setFormData] = useState({
        fullName: '',
        dateOfBirth: '',
        gender: '',
        education: '',
        grade: '',
        skills: [],
        interests: [],
        locality: '',
        aadhaarNumber: '',
    });

    const [skillInput, setSkillInput] = useState('');
    const [interestInput, setInterestInput] = useState('');

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        validateAndSetFile(file);
    };

    const validateAndSetFile = (file) => {
        if (!file) return;

        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!validTypes.includes(file.type)) {
            alert('Please upload a PDF or DOCX file only');
            return;
        }

        if (file.size > maxSize) {
            alert('File size must be less than 5MB');
            return;
        }

        setUploadedFile(file);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleUploadResume = async () => {
        if (!uploadedFile) {
            alert('Please select a file first');
            return;
        }

        setUploading(true);
        try {
            const response = await candidatesAPI.uploadResume(uploadedFile);
            const parsedData = response.data.parsed_data;

            // Update profile context with parsed data
            updateMultipleFields(parsedData);

            alert('✅ Resume parsed successfully! Redirecting to complete your profile...');
            navigate('/profile-completion');
        } catch (error) {
            console.error('Error uploading resume:', error);
            alert('Failed to parse resume. Please try manual entry.');
        } finally {
            setUploading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddSkill = () => {
        if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
            setFormData(prev => ({
                ...prev,
                skills: [...prev.skills, skillInput.trim()]
            }));
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skill) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.filter(s => s !== skill)
        }));
    };

    const handleAddInterest = () => {
        if (interestInput.trim() && !formData.interests.includes(interestInput.trim())) {
            setFormData(prev => ({
                ...prev,
                interests: [...prev.interests, interestInput.trim()]
            }));
            setInterestInput('');
        }
    };

    const handleRemoveInterest = (interest) => {
        setFormData(prev => ({
            ...prev,
            interests: prev.interests.filter(i => i !== interest)
        }));
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();

        // Update profile context
        updateMultipleFields(formData);

        alert('✅ Profile details saved! Proceeding to complete profile...');
        navigate('/profile-completion');
    };

    return (
        <div className="profile-entry-page">
            {/* Header */}
            <div className="entry-header">
                <div className="header-emblem">☸</div>
                <h1>PM Internship Scheme - Profile Creation</h1>
                <p>Choose how you'd like to create your profile</p>
            </div>

            {/* Option Selection */}
            {!selectedOption && (
                <div className="option-selection">
                    <div
                        className="option-card ai-upload-card"
                        onClick={() => setSelectedOption('ai')}
                    >
                        <CloudUploadIcon className="option-icon" />
                        <h2>AI-Powered Upload</h2>
                        <p>Upload your resume and let AI extract your details automatically</p>
                        <div className="file-types">
                            <span className="badge">PDF</span>
                            <span className="badge">DOCX</span>
                        </div>
                        <button className="btn btn-primary">
                            Choose AI Upload →
                        </button>
                    </div>

                    <div className="divider-vertical">OR</div>

                    <div
                        className="option-card manual-fill-card"
                        onClick={() => setSelectedOption('manual')}
                    >
                        <EditNoteIcon className="option-icon" />
                        <h2>Fill Manually</h2>
                        <p>Enter your professional details step by step</p>
                        <div className="manual-benefits">
                            ✓ Complete control<br />
                            ✓ Detailed information
                        </div>
                        <button className="btn btn-secondary">
                            Choose Manual Entry →
                        </button>
                    </div>
                </div>
            )}

            {/* AI Upload Section */}
            {selectedOption === 'ai' && (
                <div className="upload-section">
                    <button
                        className="btn-back"
                        onClick={() => setSelectedOption(null)}
                    >
                        ← Back to Options
                    </button>

                    <div className="upload-container">
                        <h2>
                            <CloudUploadIcon /> Upload Your Resume
                        </h2>
                        <p className="upload-subtitle">
                            Our AI will automatically extract your details from your resume
                        </p>

                        <div
                            className={`file-drop-zone ${dragActive ? 'drag-active' : ''} ${uploadedFile ? 'file-selected' : ''}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            {!uploadedFile ? (
                                <>
                                    <InsertDriveFileIcon className="drop-icon" />
                                    <h3>Drag & Drop your resume here</h3>
                                    <p>or</p>
                                    <label htmlFor="resume-file" className="btn btn-primary">
                                        Browse Files
                                    </label>
                                    <input
                                        type="file"
                                        id="resume-file"
                                        accept=".pdf,.docx,.doc"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />
                                    <small>Supported formats: PDF, DOCX (Max 5MB)</small>
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon className="success-icon" />
                                    <h3>{uploadedFile.name}</h3>
                                    <p>{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                                    <button
                                        className="btn-change"
                                        onClick={() => setUploadedFile(null)}
                                    >
                                        Change File
                                    </button>
                                </>
                            )}
                        </div>

                        {uploadedFile && (
                            <button
                                className="btn btn-primary btn-large"
                                onClick={handleUploadResume}
                                disabled={uploading}
                            >
                                {uploading ? 'Processing Resume...' : 'Upload & Extract Details →'}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Manual Fill Section */}
            {selectedOption === 'manual' && (
                <div className="manual-section">
                    <button
                        className="btn-back"
                        onClick={() => setSelectedOption(null)}
                    >
                        ← Back to Options
                    </button>

                    <div className="manual-container">
                        <h2>
                            <EditNoteIcon /> Enter Your Professional Details
                        </h2>
                        <p className="manual-subtitle">
                            Fill in all the required information to create your profile
                        </p>

                        <form onSubmit={handleManualSubmit} className="manual-form">
                            {/* Personal Info */}
                            <div className="form-section">
                                <h3><PersonIcon /> Personal Information</h3>

                                <div className="form-group">
                                    <label>Full Name <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter your full name"
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Date of Birth <span className="required">*</span></label>
                                        <input
                                            type="date"
                                            name="dateOfBirth"
                                            value={formData.dateOfBirth}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Gender <span className="required">*</span></label>
                                        <select
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Education */}
                            <div className="form-section">
                                <h3><SchoolIcon /> Education</h3>

                                <div className="form-group">
                                    <label>Highest Qualification <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        name="education"
                                        value={formData.education}
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g., B.Tech Computer Science"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Grade/CGPA/Percentage <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        name="grade"
                                        value={formData.grade}
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g., 8.5 CGPA or 75%"
                                    />
                                </div>
                            </div>

                            {/* Skills & Interests */}
                            <div className="form-section">
                                <h3><CodeIcon /> Skills & Interests</h3>

                                <div className="form-group">
                                    <label>Skills <span className="required">*</span></label>
                                    <div className="tag-input-group">
                                        <input
                                            type="text"
                                            value={skillInput}
                                            onChange={(e) => setSkillInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                                            placeholder="Type a skill and press Enter"
                                        />
                                        <button type="button" onClick={handleAddSkill} className="btn-add">
                                            Add
                                        </button>
                                    </div>
                                    <div className="tags-display">
                                        {formData.skills.map(skill => (
                                            <span key={skill} className="tag">
                                                {skill}
                                                <button type="button" onClick={() => handleRemoveSkill(skill)}>×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Interests</label>
                                    <div className="tag-input-group">
                                        <input
                                            type="text"
                                            value={interestInput}
                                            onChange={(e) => setInterestInput(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                                            placeholder="Type an interest and press Enter"
                                        />
                                        <button type="button" onClick={handleAddInterest} className="btn-add">
                                            Add
                                        </button>
                                    </div>
                                    <div className="tags-display">
                                        {formData.interests.map(interest => (
                                            <span key={interest} className="tag interest-tag">
                                                {interest}
                                                <button type="button" onClick={() => handleRemoveInterest(interest)}>×</button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Location & Aadhaar */}
                            <div className="form-section">
                                <h3><LocationOnIcon /> Location & Verification</h3>

                                <div className="form-group">
                                    <label>Locality/City <span className="required">*</span></label>
                                    <input
                                        type="text"
                                        name="locality"
                                        value={formData.locality}
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g., Bangalore, Karnataka"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        <FingerprintIcon style={{ fontSize: '1.2rem', verticalAlign: 'middle' }} />
                                        {' '}Aadhaar Number <span className="required">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="aadhaarNumber"
                                        value={formData.aadhaarNumber}
                                        onChange={handleChange}
                                        required
                                        placeholder="XXXX XXXX XXXX"
                                        maxLength={12}
                                    />
                                    <small>12-digit Aadhaar number for identity verification</small>
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary btn-large">
                                Save Details & Continue →
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfileEntry;
