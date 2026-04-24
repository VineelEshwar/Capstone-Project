import { createContext, useContext, useState, useEffect } from 'react';

const ProfileContext = createContext();

export function useProfile() {
    const context = useContext(ProfileContext);
    if (!context) {
        throw new Error('useProfile must be used within ProfileProvider');
    }
    return context;
}

export function ProfileProvider({ children }) {
    const [currentStep, setCurrentStep] = useState(1);
    const [profileData, setProfileData] = useState({
        // Step 1: Personal Details
        fullName: '',
        dateOfBirth: '',
        gender: '',
        category: '',

        // Step 2: Aadhaar & KYC
        aadhaarNumber: '',
        aadhaarVerified: false,
        kycMethod: '', // 'otp' or 'digilocker'

        // Step 3: Contact Details
        mobile: '',
        email: '',
        permanentAddress: '',
        currentAddress: '',

        // Step 4: Education
        highestQualification: '',
        university: '',
        college: '',
        branch: '',
        yearOfPassing: '',
        cgpa: '',

        // Step 5: Skills & Languages
        skills: [],
        languages: [],
        certifications: [],
        interests: [],

        // Step 6: Bank Details
        accountHolderName: '',
        accountNumber: '',
        ifscCode: '',
        bankName: '',

        // Step 7: Preferences
        preferredDomain: '',
        preferredLocation: '',
        preferredDuration: '',
        remoteWork: false,
    });

    const [stepCompletion, setStepCompletion] = useState({
        step1: false,
        step2: false,
        step3: false,
        step4: false,
        step5: false,
        step6: false,
        step7: false,
    });

    // Load saved progress from localStorage
    useEffect(() => {
        const savedProgress = localStorage.getItem('pm_profile_progress');
        if (savedProgress) {
            try {
                const parsed = JSON.parse(savedProgress);
                setCurrentStep(parsed.currentStep || 1);
                setProfileData(parsed.profileData || profileData);
                setStepCompletion(parsed.stepCompletion || stepCompletion);
            } catch (error) {
                console.error('Error loading profile progress:', error);
            }
        }
    }, []);

    // Save progress to localStorage whenever it changes
    useEffect(() => {
        const progressData = {
            currentStep,
            profileData,
            stepCompletion,
            lastUpdated: new Date().toISOString(),
        };
        localStorage.setItem('pm_profile_progress', JSON.stringify(progressData));
    }, [currentStep, profileData, stepCompletion]);

    const updateProfileData = (field, value) => {
        setProfileData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const updateMultipleFields = (fields) => {
        setProfileData(prev => ({
            ...prev,
            ...fields
        }));
    };

    const completeStep = (stepNumber) => {
        setStepCompletion(prev => ({
            ...prev,
            [`step${stepNumber}`]: true
        }));
    };

    const goToStep = (stepNumber) => {
        if (stepNumber >= 1 && stepNumber <= 7) {
            setCurrentStep(stepNumber);
        }
    };

    const nextStep = () => {
        if (currentStep < 7) {
            completeStep(currentStep);
            setCurrentStep(currentStep + 1);
        }
    };

    const previousStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const calculateCompletionPercentage = () => {
        const completedSteps = Object.values(stepCompletion).filter(Boolean).length;
        return Math.round((completedSteps / 7) * 100);
    };

    const isProfileComplete = () => {
        return calculateCompletionPercentage() === 100;
    };

    const resetProfile = () => {
        setCurrentStep(1);
        setProfileData({
            fullName: '',
            dateOfBirth: '',
            gender: '',
            category: '',
            aadhaarNumber: '',
            aadhaarVerified: false,
            kycMethod: '',
            mobile: '',
            email: '',
            permanentAddress: '',
            currentAddress: '',
            highestQualification: '',
            university: '',
            college: '',
            branch: '',
            yearOfPassing: '',
            cgpa: '',
            skills: [],
            languages: [],
            certifications: [],
            interests: [],
            accountHolderName: '',
            accountNumber: '',
            ifscCode: '',
            bankName: '',
            preferredDomain: '',
            preferredLocation: '',
            preferredDuration: '',
            remoteWork: false,
        });
        setStepCompletion({
            step1: false,
            step2: false,
            step3: false,
            step4: false,
            step5: false,
            step6: false,
            step7: false,
        });
        localStorage.removeItem('pm_profile_progress');
    };

    const value = {
        currentStep,
        profileData,
        stepCompletion,
        updateProfileData,
        updateMultipleFields,
        completeStep,
        goToStep,
        nextStep,
        previousStep,
        calculateCompletionPercentage,
        isProfileComplete,
        resetProfile,
    };

    return (
        <ProfileContext.Provider value={value}>
            {children}
        </ProfileContext.Provider>
    );
}

export default ProfileContext;
