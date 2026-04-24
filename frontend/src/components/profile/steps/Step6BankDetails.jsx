import { useState } from 'react';
import './ProfileSteps.css';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LockIcon from '@mui/icons-material/Lock';

function Step6BankDetails({ data, onUpdate, onNext, onPrevious }) {
    const [formData, setFormData] = useState({
        accountHolderName: data.accountHolderName || data.fullName || '',
        accountNumber: data.accountNumber || '',
        confirmAccountNumber: '',
        ifscCode: data.ifscCode || '',
        bankName: data.bankName || '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value.toUpperCase() // IFSC codes are uppercase
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleAccountNumberChange = (e) => {
        const { name, value } = e.target;
        const numbersOnly = value.replace(/\D/g, '');
        setFormData(prev => ({
            ...prev,
            [name]: numbersOnly
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.accountHolderName.trim()) {
            newErrors.accountHolderName = 'Account holder name is required';
        }

        if (!formData.accountNumber) {
            newErrors.accountNumber = 'Account number is required';
        } else if (formData.accountNumber.length < 9 || formData.accountNumber.length > 18) {
            newErrors.accountNumber = 'Account number must be 9-18 digits';
        }

        if (formData.accountNumber !== formData.confirmAccountNumber) {
            newErrors.confirmAccountNumber = 'Account numbers do not match';
        }

        if (!formData.ifscCode) {
            newErrors.ifscCode = 'IFSC code is required';
        } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
            newErrors.ifscCode = 'Invalid IFSC code format (e.g., SBIN0001234)';
        }

        if (!formData.bankName.trim()) {
            newErrors.bankName = 'Bank name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validate()) {
            const { confirmAccountNumber, ...dataToSave } = formData;
            onUpdate(dataToSave);
            onNext();
        }
    };

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large">
                    <AccountBalanceIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Bank Details</h2>
                <p>Required for stipend payment via DBT (Direct Benefit Transfer)</p>
            </div>

            <form onSubmit={handleSubmit} className="step-form">
                {/* Security Notice */}
                <div style={{
                    background: 'var(--info-light)',
                    border: '2px solid var(--info)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-lg)',
                    marginBottom: 'var(--spacing-xl)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--spacing-md)'
                }}>
                    <LockIcon style={{ color: 'var(--info)', fontSize: '1.5rem' }} />
                    <div>
                        <strong style={{ color: 'var(--text-primary)' }}>Your data is secure</strong>
                        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginTop: 'var(--spacing-xs)' }}>
                            Bank details are encrypted and used only for Direct Benefit Transfer (DBT) of internship stipend as per Government of India guidelines.
                        </p>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <AccountBalanceIcon className="label-icon" />
                        Account Holder Name <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="accountHolderName"
                        value={formData.accountHolderName}
                        onChange={handleChange}
                        className={`form-input ${errors.accountHolderName ? 'error' : ''}`}
                        placeholder="Name as per bank account"
                    />
                    {errors.accountHolderName && <span className="error-message">{errors.accountHolderName}</span>}
                    <small className="form-hint">Name should match your bank account</small>
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <CreditCardIcon className="label-icon" />
                        Account Number <span className="required">*</span>
                    </label>
                    <input
                        type="password"
                        name="accountNumber"
                        value={formData.accountNumber}
                        onChange={handleAccountNumberChange}
                        className={`form-input ${errors.accountNumber ? 'error' : ''}`}
                        placeholder="Enter your bank account number"
                        maxLength={18}
                    />
                    {errors.accountNumber && <span className="error-message">{errors.accountNumber}</span>}
                </div>

                <div className="form-group">
                    <label className="form-label">
                        <CreditCardIcon className="label-icon" />
                        Confirm Account Number <span className="required">*</span>
                    </label>
                    <input
                        type="text"
                        name="confirmAccountNumber"
                        value={formData.confirmAccountNumber}
                        onChange={handleAccountNumberChange}
                        className={`form-input ${errors.confirmAccountNumber ? 'error' : ''}`}
                        placeholder="Re-enter account number to confirm"
                        maxLength={18}
                    />
                    {errors.confirmAccountNumber && <span className="error-message">{errors.confirmAccountNumber}</span>}
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">
                            <AccountBalanceIcon className="label-icon" />
                            IFSC Code <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            name="ifscCode"
                            value={formData.ifscCode}
                            onChange={handleChange}
                            className={`form-input ${errors.ifscCode ? 'error' : ''}`}
                            placeholder="e.g., SBIN0001234"
                            maxLength={11}
                            style={{ textTransform: 'uppercase' }}
                        />
                        {errors.ifscCode && <span className="error-message">{errors.ifscCode}</span>}
                        <small className="form-hint">11-character IFSC code</small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            <AccountBalanceIcon className="label-icon" />
                            Bank Name <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            name="bankName"
                            value={formData.bankName}
                            onChange={handleChange}
                            className={`form-input ${errors.bankName ? 'error' : ''}`}
                            placeholder="e.g., State Bank of India"
                        />
                        {errors.bankName && <span className="error-message">{errors.bankName}</span>}
                    </div>
                </div>

                <div className="form-actions">
                    <button type="button" onClick={onPrevious} className="btn btn-secondary-outline">
                        ← Previous
                    </button>
                    <button type="submit" className="btn btn-primary btn-large">
                        Save & Continue →
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Step6BankDetails;
