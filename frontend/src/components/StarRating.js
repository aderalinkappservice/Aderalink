import React, { useState } from 'react';
import { LuStar } from 'react-icons/lu';
import './StarRating.css';

export default function StarRating({
  value = 0,
  onChange,
  interactive = false,
  size = 18,
  showValue = false,
  totalReviews,
}) {
  const [hoverValue, setHoverValue] = useState(0);

  const displayRating = interactive && hoverValue > 0 ? hoverValue : value;

  return (
    <div className={`star-rating-container ${interactive ? 'is-interactive' : ''}`}>
      <div className="star-rating-stars">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= Math.round(displayRating);
          return (
            <button
              key={star}
              type="button"
              className={`star-btn ${isFilled ? 'filled' : 'empty'}`}
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(star)}
              onMouseEnter={() => interactive && setHoverValue(star)}
              onMouseLeave={() => interactive && setHoverValue(0)}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
            >
              <LuStar
                size={size}
                className={`star-icon ${isFilled ? 'star-filled' : 'star-empty'}`}
              />
            </button>
          );
        })}
      </div>

      {showValue && (
        <span className="star-rating-text">
          <strong>{value > 0 ? Number(value).toFixed(1) : 'New'}</strong>
          {totalReviews !== undefined && (
            <span className="star-rating-count">({totalReviews})</span>
          )}
        </span>
      )}
    </div>
  );
}

