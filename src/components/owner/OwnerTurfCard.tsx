import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  toggleTurfStatus,
  deleteTurf,
  getTurfStats,
} from "../../services/ownerTurfService";
import type { Turf } from "../../types/turf.types";
import "./OwnerTurfCard.css";

interface OwnerTurfCardProps {
  turf: Turf;
  onUpdate: () => void;
}

const OwnerTurfCard: React.FC<OwnerTurfCardProps> = ({ turf, onUpdate }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const stats = getTurfStats(turf.id);

  const handleToggleStatus = async () => {
    setIsLoading(true);
    try {
      const success = toggleTurfStatus(turf.id);
      if (success) {
        onUpdate();
      }
    } catch (error) {
      alert("Failed to update status");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const success = deleteTurf(turf.id);
      if (success) {
        setShowDeleteConfirm(false);
        onUpdate();
      }
    } catch (error) {
      alert("Failed to delete turf");
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className={`owner-turf-card ${!turf.isActive ? "inactive" : ""}`}>
      <div className="turf-card-header">
        <div className="turf-image-section">
          <img
            src={turf.images[0]}
            alt={turf.name}
            className="turf-thumbnail"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src =
                "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=300&h=200&fit=crop";
            }}
          />
          <div className="turf-status-badge">
            <span
              className={`status-indicator ${
                turf.isActive ? "active" : "inactive"
              }`}
            >
              {turf.isActive ? "🟢 Active" : "🔴 Inactive"}
            </span>
          </div>
        </div>

        <div className="turf-info-section">
          <h3 className="turf-name">{turf.name}</h3>
          <p className="turf-location">
            📍 {turf.location.area}, {turf.location.city}
          </p>

          <div className="turf-sports">
            {turf.sports.map((sport) => (
              <span key={sport} className="sport-tag">
                {sport}
              </span>
            ))}
          </div>

          <div className="turf-pricing">
            <span className="base-price">
              {formatPrice(turf.pricing.hourlyRate)}/hour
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

          <div className="turf-rating">
            <span className="stars">{"★".repeat(Math.floor(turf.rating))}</span>
            <span className="rating-text">
              {turf.rating} ({turf.totalReviews} reviews)
            </span>
          </div>
        </div>
      </div>

      <div className="turf-stats-section">
        <div className="stat-item">
          <span className="stat-number">{stats.totalBookings}</span>
          <span className="stat-label">Total Bookings</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.thisMonthBookings}</span>
          <span className="stat-label">This Month</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{formatPrice(stats.totalRevenue)}</span>
          <span className="stat-label">Total Revenue</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.confirmedBookings}</span>
          <span className="stat-label">Confirmed</span>
        </div>
      </div>

      <div className="turf-actions">
        <Link to={`/owner/turf/edit/${turf.id}`} className="action-btn edit">
          ✏️ Edit
        </Link>

        <Link
          to={`/customer/turf/${turf.id}`}
          className="action-btn view"
          target="_blank"
        >
          👁️ Preview
        </Link>

        <button
          onClick={handleToggleStatus}
          disabled={isLoading}
          className={`action-btn toggle ${
            turf.isActive ? "deactivate" : "activate"
          }`}
        >
          {turf.isActive ? "⏸️ Deactivate" : "▶️ Activate"}
        </button>

        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="action-btn delete"
        >
          🗑️ Delete
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div
          className="modal-overlay"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete Turf</h3>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p>Are you sure you want to permanently delete this turf?</p>
              <div className="delete-warning">
                <strong>{turf.name}</strong>
                <p>
                  ⚠️ This action cannot be undone. All booking history will be
                  lost.
                </p>
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="action-btn cancel"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="action-btn delete"
              >
                {isLoading ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerTurfCard;
