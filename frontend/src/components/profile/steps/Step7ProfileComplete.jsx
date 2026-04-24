import './ProfileSteps.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditIcon from '@mui/icons-material/Edit';

function Step7ProfileComplete({ data, onPrevious, onSubmit, goToStep }) {
    const handleFinalSubmit = () => {
        if (window.confirm('Are you sure you want to submit your profile? You can edit it later from the settings.')) {
            onSubmit();
        }
    };

    const sections = [
        {
            title: 'Personal Details',
            stepNumber: 1,
            fields: [
                { label: 'Full Name', value: data.fullName },
                { label: 'Date of Birth', value: data.dateOfBirth },
                { label: 'Gender', value: data.gender },
                { label: 'Category', value: data.category || 'Not disclosed' }
            ]
        },
        {
            title: 'Aadhaar & KYC',
            stepNumber: 2,
            fields: [
                { label: 'Aadhaar Number', value: data.aadhaarNumber ? `XXXX-XXXX-${data.aadhaarNumber.slice(-4)}` : 'Not provided' },
                { label: 'Verification Status', value: data.aadhaarVerified ? '✓ Verified' : '✗ Not Verified' }
            ]
        },
        {
            title: 'Contact Details',
            stepNumber: 3,
            fields: [
                { label: 'Mobile', value: data.mobile },
                { label: 'Email', value: data.email },
                { label: 'Permanent Address', value: data.permanentAddress },
                { label: 'Current Address', value: data.currentAddress }
            ]
        },
        {
            title: 'Education',
            stepNumber: 4,
            fields: [
                { label: 'Qualification', value: data.highestQualification },
                { label: 'University', value: data.university },
                { label: 'College', value: data.college },
                { label: 'Branch', value: data.branch },
                { label: 'Year of Passing', value: data.yearOfPassing },
                { label: 'CGPA/Percentage', value: data.cgpa || 'Not provided' }
            ]
        },
        {
            title: 'Skills & Languages',
            stepNumber: 5,
            fields: [
                { label: 'Skills', value: data.skills?.length > 0 ? data.skills.join(', ') : 'None added' },
                { label: 'Languages', value: data.languages?.length > 0 ? data.languages.join(', ') : 'None added' },
                { label: 'Certifications', value: data.certifications?.length > 0 ? data.certifications.join(', ') : 'None added' }
            ]
        },
        {
            title: 'Bank Details',
            stepNumber: 6,
            fields: [
                { label: 'Account Holder', value: data.accountHolderName },
                { label: 'Account Number', value: data.accountNumber ? `XXXXXX${data.accountNumber.slice(-4)}` : 'Not provided' },
                { label: 'IFSC Code', value: data.ifscCode },
                { label: 'Bank Name', value: data.bankName }
            ]
        }
    ];

    return (
        <div className="profile-step">
            <div className="step-header">
                <div className="step-icon-large" style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)' }}>
                    <CheckCircleIcon style={{ fontSize: '2.5rem' }} />
                </div>
                <h2>Review Your Profile</h2>
                <p>Please review all the information before submitting</p>
            </div>

            <div className="step-form">
                {sections.map((section, index) => (
                    <div key={index} style={{
                        marginBottom: 'var(--spacing-xl)',
                        padding: 'var(--spacing-lg)',
                        background: 'var(--surface-light)',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--border-light)'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 'var(--spacing-md)',
                            paddingBottom: 'var(--spacing-sm)',
                            borderBottom: '2px solid var(--border-medium)'
                        }}>
                            <h3 style={{ margin: 0, color: 'var(--primary)' }}>{section.title}</h3>
                            <button
                                type="button"
                                onClick={() => goToStep(section.stepNumber)}
                                className="btn btn-secondary"
                                style={{ padding: 'var(--spacing-sm) var(--spacing-md)', fontSize: 'var(--font-size-sm)' }}
                            >
                                <EditIcon style={{ fontSize: '1rem', marginRight: 'var(--spacing-xs)' }} />
                                Edit
                            </button>
                        </div>

                        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                            {section.fields.map((field, idx) => (
                                <div key={idx} style={{
                                    display: 'grid',
                                    gridTemplateColumns: '160px 1fr',
                                    gap: 'var(--spacing-md)',
                                    padding: 'var(--spacing-xs) 0'
                                }}>
                                    <span style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-secondary)' }}>
                                        {field.label}:
                                    </span>
                                    <span style={{ color: 'var(--text-primary)' }}>
                                        {field.value || 'Not provided'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Confirmation Checkbox */}
                <div style={{
                    background: 'var(--warning-light)',
                    border: '2px solid var(--warning)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-lg)',
                    marginBottom: 'var(--spacing-xl)'
                }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 'var(--font-weight-semibold)' }}>
                        ⚠️ Declaration
                    </p>
                    <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginTop: 'var(--spacing-sm)' }}>
                        I hereby declare that all the information provided above is true and correct to the best of my knowledge. I understand that any false information may lead to disqualification from the PM Internship Scheme.
                    </p>
                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        onClick={onPrevious}
                        className="btn btn-secondary-outline"
                    >
                        ← Previous
                    </button>
                    <button
                        type="button"
                        onClick={handleFinalSubmit}
                        className="btn btn-primary btn-large"
                        style={{ background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)' }}
                    >
                        <CheckCircleIcon style={{ marginRight: 'var(--spacing-sm)' }} />
                        Submit Profile
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Step7ProfileComplete;
