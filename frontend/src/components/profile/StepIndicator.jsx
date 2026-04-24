import './StepIndicator.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

function StepIndicator({ currentStep, totalSteps = 7, stepLabels }) {
    const defaultLabels = [
        'Personal Details',
        'Aadhaar & KYC',
        'Contact Details',
        'Education',
        'Skills & Languages',
        'Bank Details',
        'Review & Submit'
    ];

    const labels = stepLabels || defaultLabels;

    return (
        <div className="step-indicator">
            <div className="step-progress-bar">
                <div
                    className="step-progress-fill"
                    style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                ></div>
            </div>

            <div className="steps-container">
                {Array.from({ length: totalSteps }, (_, index) => {
                    const stepNumber = index + 1;
                    const isCompleted = stepNumber < currentStep;
                    const isCurrent = stepNumber === currentStep;
                    const isUpcoming = stepNumber > currentStep;

                    return (
                        <div
                            key={stepNumber}
                            className={`step-item ${isCurrent ? 'current' : ''} ${isCompleted ? 'completed' : ''} ${isUpcoming ? 'upcoming' : ''}`}
                        >
                            <div className="step-icon-wrapper">
                                {isCompleted && (
                                    <CheckCircleIcon className="step-icon completed-icon" />
                                )}
                                {isCurrent && (
                                    <FiberManualRecordIcon className="step-icon current-icon" />
                                )}
                                {isUpcoming && (
                                    <RadioButtonUncheckedIcon className="step-icon upcoming-icon" />
                                )}
                                <span className="step-number">{stepNumber}</span>
                            </div>
                            <div className="step-label">{labels[index]}</div>
                            {stepNumber < totalSteps && <div className="step-connector"></div>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default StepIndicator;
