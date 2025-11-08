// src/components/common/Button.jsx
import React from 'react';
import './Button.css';

const Button = ({
    children,
    onClick,
    disabled = false,
    mode = 'primary', // 'primary', 'secondary', 'tertiary'
    size = 'medium', // 'small', 'medium', 'large'
    className = '',
    type = 'button',
}) => {
    const buttonClasses = `custom-button custom-button-${mode} custom-button-${size} ${className} ${disabled ? 'disabled' : ''}`.trim();

    return (
        <button
            type={type}
            className={buttonClasses}
            onClick={onClick}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

export default Button;

