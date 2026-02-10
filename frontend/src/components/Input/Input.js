import React from 'react';
import './Input.css';

const Input = ({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder,
    required = false,
    error,
    disabled = false,
    as = 'input',
    options = [],
    className = '',
    ...props
}) => {
    // Combine component specific class 'input-control' with any custom classes
    const controlClasses = `input-control ${className} ${error ? 'input-error' : ''}`;

    return (
        <div className="input-group">
            {label && (
                <label className="input-label" htmlFor={name}>
                    {label} {required && <span style={{ color: 'var(--accent-secondary)' }}>*</span>}
                </label>
            )}

            {as === 'textarea' ? (
                <textarea
                    id={name}
                    className={controlClasses}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    {...props}
                />
            ) : as === 'select' ? (
                <select
                    id={name}
                    className={controlClasses}
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    {...props}
                >
                    <option value="">{placeholder || 'Select an option'}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    id={name}
                    type={type}
                    className={controlClasses}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    {...props}
                />
            )}

            {error && (
                <div className="input-error-msg">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="6" cy="6" r="6" fill="#FCA5A5" fillOpacity="0.2" />
                        <path d="M6 3.5V6.5M6 8.5H6.005" stroke="#EF4444" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {error}
                </div>
            )}
        </div>
    );
};

export default Input;
