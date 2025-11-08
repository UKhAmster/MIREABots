// src/components/common/Checkbox.jsx
import './Checkbox.css';

const Checkbox = ({ checked, onChange, disabled = false, className = '' }) => {
    return (
        <label className={`custom-checkbox ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} ${className}`}>
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                className="checkbox-input"
            />
            <span className="checkbox-mark">
                {checked && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M10 3L4.5 8.5L2 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}
            </span>
        </label>
    );
};

export default Checkbox;

