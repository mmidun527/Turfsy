import React from "react";
import { Link } from "react-router-dom";
import type { Turf } from "../../types/turf.types";
import "./TurfCard.css";

interface TurfCardProps {
  turf: Turf;
  showDistance?: boolean;
  distance?: number;
}

const TurfCard: React.FC<TurfCardProps> = ({
  turf,
  showDistance,
  distance,
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const renderRatingStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={i} className="star filled">
          ★
        </span>
      );
    }

    if (hasHalfStar) {
      stars.push(
        <span key="half" className="star half">
          ★
        </span>
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="star empty">
          ★
        </span>
      );
    }

    return stars;
  };

  return (
    <div className="turf-card">
      <div className="turf-image-container">
        <img
          src={turf.images[0]}
          alt={turf.name}
          className="turf-image"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src =
              "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800&h=600&fit=crop";
          }}
        />
        <div className="turf-badge-container">
          {turf.features.lighting && (
            <span className="turf-badge">🌙 Night Play</span>
          )}
          {turf.rating >= 4.5 && (
            <span className="turf-badge premium">⭐ Premium</span>
          )}
        </div>
      </div>

      <div className="turf-content">
        <div className="turf-header">
          <h3 className="turf-name">{turf.name}</h3>
          <div className="turf-rating">
            <div className="stars">{renderRatingStars(turf.rating)}</div>
            <span className="rating-text">
              {turf.rating} ({turf.totalReviews})
            </span>
          </div>
        </div>

        <div className="turf-location">
          📍 {turf.location.area}, {turf.location.city}
          {showDistance && distance && (
            <span className="distance"> • {distance.toFixed(1)}km away</span>
          )}
        </div>

        <div className="turf-sports">
          {turf.sports.map((sport) => (
            <span key={sport} className="sport-tag">
              {sport}
            </span>
          ))}
        </div>

        <div className="turf-amenities">
          {turf.amenities.slice(0, 3).map((amenity) => (
            <span key={amenity} className="amenity-item">
              ✓ {amenity}
            </span>
          ))}
          {turf.amenities.length > 3 && (
            <span className="amenity-more">
              +{turf.amenities.length - 3} more
            </span>
          )}
        </div>

        <div className="turf-footer">
          <div className="turf-pricing">
            <span className="price">
              {formatPrice(turf.pricing.hourlyRate)}
              <span className="price-unit">/hour</span>
            </span>
            {turf.pricing.peakHourMultiplier && (
              <span className="peak-price">
                Peak:{" "}
                {formatPrice(
                  turf.pricing.hourlyRate * turf.pricing.peakHourMultiplier
                )}
              </span>
            )}
          </div>

          <Link to={`/customer/turf/${turf.id}`} className="view-details-btn">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TurfCard;
