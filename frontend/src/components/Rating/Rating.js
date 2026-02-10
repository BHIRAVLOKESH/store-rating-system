import React, { useState } from 'react';
import './Rating.css';

const Rating = ({
    value = 0,
    onChange,
    readonly = false,
    size = 'medium',
    showValue = false,
    count = null
}) => {
    // Current hover state for interactive ratings
    const [hover, setHover] = useState(0);

    const handleRatingClick = (rating) => {
        if (!readonly && onChange) {
            onChange(rating);
        }
    };

    return (
        <div className={`rating-display rating-${size}`}>
            <div
                className="rating-container"
                onMouseLeave={() => setHover(0)}
            >
                {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= (hover || value);

                    return (
                        <span
                            key={star}
                            className={`rating-star ${filled ? 'filled' : ''} ${readonly ? 'readonly' : ''}`}
                            onClick={() => handleRatingClick(star)}
                            onMouseEnter={() => !readonly && setHover(star)}
                            role={readonly ? 'img' : 'button'}
                            aria-label={`${star} Stars`}
                        >
                            ★
                        </span>
                    );
                })}
            </div>

            {(showValue || count !== null) && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                    {showValue && <span className="rating-value">{Number(value).toFixed(1)}</span>}
                    {count !== null && (
                        <span className="rating-count">
                            {count} {count === 1 ? 'review' : 'reviews'}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default Rating;
