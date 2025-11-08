// src/components/common/Input.jsx
import React from 'react';
import './Input.css';

const Input = ({
    value = '',
    onChange,
    placeholder = '',
    className = '',
    disabled = false,
    type = 'text',
}) => {
    const handleChange = (e) => {
        if (onChange) {
            onChange(e);
        }
    };

    return (
        <input
            type={type}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className={`custom-input ${className} ${disabled ? 'disabled' : ''}`}
            disabled={disabled}
        />
    );
};

export default Input;

