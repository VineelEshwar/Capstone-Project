import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '../context/ProfileContext';
import { candidatesAPI } from '../utils/api';
import StepIndicator from '../components/profile/StepIndicator';
import Step1PersonalDetails from '../components/profile/steps/Step1PersonalDetails';
import Step2AadhaarKYC from '../components/profile/steps/Step2AadhaarKYC';
import Step3ContactDetails from '../components/profile/steps/Step3ContactDetails';
import Step4EducationDetails from '../components/profile/steps/Step4EducationDetails';
import Step5SkillsLanguages from '../components/profile/steps/Step5SkillsLanguages';
import Step6BankDetails from '../components/profile/steps/Step6BankDetails';
import Step7ProfileComplete from '../components/profile/steps/Step7ProfileComplete';
import './ProfileCompletion.css';

function ProfileCompletion() {
    const navigate = useNavigate();
    const {
        currentStep,
        profileData,
        updateMultipleFields,
        nextStep,
        previousStep,
        goToStep,
        completeStep,
        isProfileComplete
    } = useProfile();

    const [saving, setSaving] = useState(false);

    const handleStepUpdate = (data) => {
        updateMultipleFields(data);
    };

    const handleNext = () => {
        completeStep(currentStep);
        nextStep();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePrevious = () => {
        previousStep();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleGoToStep = (stepNumber) => {
        goToStep(stepNumber);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFinalSubmit = async () => {
        setSaving(true);
        try {
            // Mark final step as complete
            completeStep(7);

            // Map frontend field names to backend field names
            const mappedData = {
                ...profileData,
                // Step 3: Contact Details mapping
                phone: profileData.mobile || null,
                address: profileData.currentAddress || profileData.permanentAddress || null,
                // Step 4: Education Details mapping
                degree: profileData.highestQualification || null,
                institution: profileData.college || profileData.university || null,
                field: profileData.branch || null,
                graduationYear: profileData.yearOfPassing ? parseInt(profileData.yearOfPassing) : null,
                percentage: profileData.cgpa ? parseFloat(profileData.cgpa) : null,
            };

            // Save profile to backend
            await candidatesAPI.create(mappedData);

            // Show success message
            alert('✅ Profile submitted successfully!\n\nYou can now access the dashboard and view internship recommendations.');

            // Navigate to dashboard
            navigate('/');
        } catch (error) {
            console.error('Error saving profile:', error);
            alert('Failed to submit profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const renderCurrentStep = () => {
        const commonProps = {
            data: profileData,
            onUpdate: handleStepUpdate,
            onNext: handleNext,
            onPrevious: handlePrevious
        };

        switch (currentStep) {
            case 1:
                return <Step1PersonalDetails {...commonProps} />;
            case 2:
                return <Step2AadhaarKYC {...commonProps} />;
            case 3:
                return <Step3ContactDetails {...commonProps} />;
            case 4:
                return <Step4EducationDetails {...commonProps} />;
            case 5:
                return <Step5SkillsLanguages {...commonProps} />;
            case 6:
                return <Step6BankDetails {...commonProps} />;
            case 7:
                return (
                    <Step7ProfileComplete
                        data={profileData}
                        onPrevious={handlePrevious}
                        onSubmit={handleFinalSubmit}
                        goToStep={handleGoToStep}
                    />
                );
            default:
                return <Step1PersonalDetails {...commonProps} />;
        }
    };

    return (
        <div className="profile-completion-page">
            {/* Header */}
            <div className="page-header">
                <div className="header-emblem">☸</div>
                <h1>PM Internship Scheme - Profile Completion</h1>
                <p>Complete your profile in 7 simple steps to unlock internship opportunities</p>
                <div className="completion-indicator">
                    <div className="completion-bar">
                        <div
                            className="completion-fill"
                            style={{ width: `${((currentStep - 1) / 6) * 100}%` }}
                        />
                    </div>
                    <span className="completion-text">
                        Step {currentStep} of 7
                    </span>
                </div>
            </div>

            {/* Step Indicator */}
            <div className="step-indicator-container">
                <StepIndicator currentStep={currentStep} totalSteps={7} />
            </div>

            {/* Current Step Content */}
            <div className="step-content-wrapper">
                {renderCurrentStep()}
            </div>

            {/* Government Footer */}
            <div className="profile-footer">
                <div className="footer-content">
                    <div className="footer-logo">
                        <div className="emblem-small">☸</div>
                        <div>
                            <div className="footer-title">PM Internship Scheme</div>
                            <div className="footer-subtitle">Ministry of Skill Development & Entrepreneurship</div>
                        </div>
                    </div>
                    <div className="footer-links">
                        <span>Government of India</span>
                        <span>•</span>
                        <span>Privacy Policy</span>
                        <span>•</span>
                        <span>Terms of Service</span>
                    </div>
                </div>
            </div>

            {/* Loading Overlay */}
            {saving && (
                <div className="loading-overlay">
                    <div className="loading-content">
                        <div className="spinner"></div>
                        <p>Submitting your profile...</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfileCompletion;
