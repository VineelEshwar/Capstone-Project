import { useState, useRef, useEffect } from 'react';
import './ProfileSteps.css';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import SecurityIcon from '@mui/icons-material/Security';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import CloudIcon from '@mui/icons-material/Cloud';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

function Step2AadhaarKYC({ data, onUpdate, onNext, onPrevious }) {
    const [formData, setFormData] = useState({
        aadhaarNumber: data.aadhaarNumber || '',
        aadhaarVerified: data.aadhaarVerified || false,
        kycMethod: data.kycMethod || '',
    });

    const [kycMethod, setKycMethod] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [consent, setConsent] = useState(false);
    const [errors, setErrors] = useState({});
    const [isVerifying, setIsVerifying] = useState(false);

    const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

    useEffect(() => {
        if (otpSent && timer > 0) {
            const interval = setInterval(() => {
                setTimer(prev => {
                    if (prev <= 1) {
                        setCanResend(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [otpSent, timer]);

    const handleAadhaarChange = (e) => {
        let value = e.target.value.replace(/\D/g, ''); // Only numbers
        if (value.length <= 12) {
            setFormData(prev => ({ ...prev, aadhaarNumber: value }));
            if (errors.aadhaarNumber) {
                setErrors(prev => ({ ...prev, aadhaarNumber: '' }));
            }
        }
    };

    const handleMethodSelect = (method) => {
        setKycMethod(method);
        setFormData(prev => ({ ...prev, kycMethod: method }));
    };

    const validateAadhaar = () => {
        if (!formData.aadhaarNumber) {
            setErrors({ aadhaarNumber: 'Aadhaar number is required' });
            return false;
        }
        if (formData.aadhaarNumber.length !== 12) {
            setErrors({ aadhaarNumber: 'Aadhaar number must be 12 digits' });
            return false;
        }
        if (!consent) {
            setErrors({ consent: 'You must provide consent to proceed' });
            return false;
        }
        return true;
    };

    const handleSendOTP = () => {
        if (!validateAadhaar()) return;

        // Mock API call to send OTP
        setIsVerifying(true);
        setTimeout(() => {
            setOtpSent(true);
            setIsVerifying(false);
            setTimer(60);
            setCanResend(false);
            alert('Mock: OTP sent to your Aadhaar-linked mobile number ending with ****7890');
        }, 1000);
    };

    const handleResendOTP = () => {
        setTimer(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        alert('Mock: OTP resent to your Aadhaar-linked mobile');
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return; // Only numbers

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1); // Only last character
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            otpRefs[index + 1].current?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs[index - 1].current?.focus();
        }
    };

    const handleVerifyOTP = () => {
        const enteredOtp = otp.join('');
        if (enteredOtp.length !== 6) {
            setErrors({ otp: 'Please enter complete OTP' });
            return;
        }

        // Mock OTP verification
        setIsVerifying(true);
        setTimeout(() => {
            setFormData(prev => ({ ...prev, aadhaarVerified: true }));
            setIsVerifying(false);
            alert('Mock: Aadhaar verified successfully!');

            // Auto-proceed after a short delay
            setTimeout(() => {
                onUpdate({ ...formData, aadhaarVerified: true });
                onNext();
            }, 1000);
        }, 1500);
    };

    const handleDigiLocker = () => {
        if (!validateAadhaar()) return;

        // Mock DigiLocker flow
        alert('Mock: Redirecting to DigiLocker for KYC verification...\nIn production, this would open DigiLocker authentication.');
        setTimeout(() => {
            setFormData(prev => ({ ...prev, aadhaarVerified: true }));
            onUpdate({ ...formData, aadhaarVerified: true });
            onNext();
        }, 2000);
    };

    const handleSkipForNow = () => {
        // Allow skipping but mark as not verified
        onUpdate({ ...formData, aadhaarVerified: false });
        onNext();
    };

    const formatAadhaar = (number) => {
        if (!number) return '';
        return number.match(/.{1,4}/g)?.join(' ') || number;
    };

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large">
                    <FingerprintIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Aadhaar-based e-KYC</h2>
                <p>Verify your identity using Aadhaar for secure profile authentication</p>
            </div>

            <form className="step-form">
                {/* Aadhaar Number Input */}
                <div className="form-group">
                    <label className="form-label">
                        <SecurityIcon className="label-icon" />
                        Aadhaar Number <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="aadhaarNumber"
                        value={formatAadhaar(formData.aadhaarNumber)}
                        onChange={handleAadhaarChange}
                        className={`form-input ${errors.aadhaarNumber ? 'error' : ''}`}
                        placeholder="XXXX XXXX XXXX"
                        maxLength={14} // 12 digits + 2 spaces
                        disabled={formData.aadhaarVerified}
                    />
                    {errors.aadhaarNumber && <span className="error-message">{errors.aadhaarNumber}</span>}
                    <small className="form-hint">Your 12-digit Aadhaar number</small>
                </div>

                {/* Consent Box */}
                <div className="consent-box">
                    <div className="consent-title">
                        <WarningAmberIcon style={{ color: 'var(--warning)' }} />
                        Consent for Aadhaar-based KYC
                    </div>
                    <div className="consent-text">
                        I hereby provide my consent to use my Aadhaar number for the purpose of establishing my identity through UIDAI's e-KYC service in accordance with the Aadhaar Act, 2016. I understand that my Aadhaar details will be used for verification purposes only and will be handled as per Government of India data protection guidelines.
                    </div>
                    <div className="consent-checkbox">
                        <input
                            type="checkbox"
                            id="aadhaar-consent"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            disabled={formData.aadhaarVerified}
                        />
                        <label htmlFor="aadhaar-consent">
                            I have read and agree to the above consent terms
                        </label>
                    </div>
                    {errors.consent && <span className="error-message">{errors.consent}</span>}
                </div>

                {/* KYC Method Selection */}
                {!otpSent && !formData.aadhaarVerified && (
                    <div className="kyc-methods">
                        <div
                            className={`kyc-method-card ${kycMethod === 'otp' ? 'selected' : ''}`}
                            onClick={() => handleMethodSelect('otp')}
                        >
                            <VerifiedUserIcon className="kyc-method-icon" />
                            <div className="kyc-method-title">Aadhaar OTP</div>
                            <div className="kyc-method-description">
                                Verify via OTP sent to your Aadhaar-linked mobile
                            </div>
                            {kycMethod === 'otp' && (
                                <button
                                    type="button"
                                    onClick={handleSendOTP}
                                    className="btn btn-primary"
                                    disabled={isVerifying}
                                    style={{ marginTop: 'var(--spacing-md)' }}
                                >
                                    {isVerifying ? 'Sending...' : 'Send OTP'}
                                </button>
                            )}
                        </div>

                        <div
                            className={`kyc-method-card ${kycMethod === 'digilocker' ? 'selected' : ''}`}
                            onClick={() => handleMethodSelect('digilocker')}
                        >
                            <CloudIcon className="kyc-method-icon" />
                            <div className="kyc-method-title">DigiLocker</div>
                            <div className="kyc-method-description">
                                Verify using your DigiLocker account
                            </div>
                            {kycMethod === 'digilocker' && (
                                <button
                                    type="button"
                                    onClick={handleDigiLocker}
                                    className="btn btn-secondary"
                                    style={{ marginTop: 'var(--spacing-md)' }}
                                >
                                    Connect DigiLocker
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* OTP Input Section */}
                {otpSent && !formData.aadhaarVerified && (
                    <div className="otp-container">
                        <h3 style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
                            Enter OTP
                        </h3>
                        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
                            OTP sent to mobile ending with ****7890
                        </p>

                        <div className="otp-inputs">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={otpRefs[index]}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    className="otp-input"
                                />
                            ))}
                        </div>

                        {errors.otp && (
                            <div style={{ textAlign: 'center', marginTop: 'var(--spacing-md)' }}>
                                <span className="error-message">{errors.otp}</span>
                            </div>
                        )}

                        <div className="otp-timer">
                            {!canResend ? (
                                <>Resend OTP in {timer}s</>
                            ) : (
                                <span className="resend-link" onClick={handleResendOTP}>
                                    Resend OTP
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleVerifyOTP}
                            className="btn btn-primary btn-large"
                            disabled={isVerifying}
                            style={{ marginTop: 'var(--spacing-lg)', width: '100%' }}
                        >
                            {isVerifying ? 'Verifying...' : 'Verify OTP'}
                        </button>
                    </div>
                )}

                {/* Verified Status */}
                {formData.aadhaarVerified && (
                    <div style={{
                        background: 'var(--success-light)',
                        padding: 'var(--spacing-xl)',
                        borderRadius: 'var(--radius-md)',
                        border: '2px solid var(--success)',
                        textAlign: 'center'
                    }}>
                        <VerifiedUserIcon style={{ fontSize: '3rem', color: 'var(--success)', marginBottom: 'var(--spacing-md)' }} />
                        <h3 style={{ color: 'var(--success)', marginBottom: 'var(--spacing-sm)' }}>
                            Aadhaar Verified Successfully!
                        </h3>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Your identity has been verified via Aadhaar e-KYC
                        </p>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="form-actions">
                    <button
                        type="button"
                        onClick={onPrevious}
                        className="btn btn-secondary-outline"
                    >
                        ← Previous
                    </button>

                    {formData.aadhaarVerified ? (
                        <button
                            type="button"
                            onClick={() => {
                                onUpdate(formData);
                                onNext();
                            }}
                            className="btn btn-primary btn-large"
                        >
                            Continue →
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleSkipForNow}
                            className="btn btn-secondary"
                        >
                            Skip for Now →
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default Step2AadhaarKYC;
