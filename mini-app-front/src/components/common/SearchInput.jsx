// src/components/common/SearchInput.jsx
import React from 'react';
import './SearchInput.css';

const SearchInput = ({ value = '', onChange, placeholder = '', className = '' }) => {
    const handleChange = (e) => {
        if (onChange) {
            onChange(e);
        }
    };

    return (
        <div className={`custom-search-input ${className}`}>
            <input
                type="text"
                value={value}
                onChange={handleChange}
                placeholder={placeholder}
                className="search-input-field"
            />
            <span className="search-icon">🔍</span>
        </div>
    );
};

export default SearchInput;

