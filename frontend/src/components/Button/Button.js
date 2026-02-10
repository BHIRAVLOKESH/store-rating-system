import React from 'react';
import './Button.css';

const Button = ({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    size = 'medium',
    fullWidth = false,
    disabled = false,
    className = ''
}) => {
    const buttonClasses = [
        'button',
        `button-${variant}`,
        size === 'small' && 'button-small',
        size === 'large' && 'button-large',
        fullWidth && 'button-full',
        className
    ].filter(Boolean).join(' ');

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
