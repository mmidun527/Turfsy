import React, { useState } from "react";
import "./StarRating.css";

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: "small" | "medium" | "large";
  readonly?: boolean;
  showValue?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  size = "medium",
  readonly = false,
  showValue = false,
}) => {
  const [hover, setHover] = useState(0);

  const handleClick = (value: number) => {
    if (!readonly && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value: number) => {
    if (!readonly) {
      setHover(value);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHover(0);
    }
  };

  return (
    <div
      className={`star-rating ${size} ${readonly ? "readonly" : "interactive"}`}
    >
      <div className="stars-container">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star ${star <= (hover || rating) ? "filled" : "empty"}`}
            onClick={() => handleClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            disabled={readonly}
          >
            ★
          </button>
        ))}
      </div>
      {showValue && <span className="rating-value">{rating.toFixed(1)}</span>}
    </div>
  );
};

export default StarRating;
