import React, { useState } from "react";
import { Link } from "react-router-dom";
import { mockTurfs } from "../../services/mockData";
import {
  cancelBooking,
  formatPrice,
  formatDate,
} from "../../services/bookingService";
import type { Booking } from "../../types/booking.types";
import "./BookingCard.css";

interface BookingCardProps {
  booking: Booking;
  onBookingUpdate: () => void;
}

const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onBookingUpdate,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // Get turf details
  const turf = mockTurfs.find((t) => t.id === booking.turfId);

  const handleCancelBooking = async () => {
    setIsLoading(true);
    try {
      const success = cancelBooking(booking.id);
      if (success) {
        onBookingUpdate();
        setShowCancelConfirm(false);
      } else {
        alert("Failed to cancel booking. Please try again.");
      }
    } catch (error) {
      alert("Error cancelling booking. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "status-confirmed";
      case "pending":
        return "status-pending";
      case "cancelled":
        return "status-cancelled";
      case "completed":
        return "status-completed";
      default:
        return "status-pending";
    }
  };

  const canCancelBooking = () => {
    const bookingDateTime = new Date(
      `${booking.date}T${booking.timeSlot.startTime}`
    );
    const now = new Date();
    const hoursUntilBooking =
      (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    return (
      booking.status !== "cancelled" &&
      booking.status !== "completed" &&
      hoursUntilBooking > 2
    ); // Can cancel up to 2 hours before
  };

  const formatBookingDate = (date: string) => {
    const bookingDate = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (date === today.toISOString().split("T")[0]) {
      return "Today";
    } else if (date === tomorrow.toISOString().split("T")[0]) {
      return "Tomorrow";
    }

    return bookingDate.toLocaleDateString("en-IN", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  if (!turf) {
    return (
      <div className="booking-card">
        <div className="booking-card-error">
          <p>Turf information not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <div className="turf-info">
          <div className="turf-image">
            <img
              src={turf.images[0]}
              alt={turf.name}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=200&h=150&fit=crop";
              }}
            />
          </div>
          <div className="turf-details">
            <h3 className="turf-name">{turf.name}</h3>
            <p className="turf-location">
              📍 {turf.location.area}, {turf.location.city}
            </p>
            <div className="booking-sports">
              {turf.sports.map((sport) => (
                <span key={sport} className="sport-tag">
                  {sport}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="booking-status-section">
          <span className={`booking-status ${getStatusColor(booking.status)}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
          <div className="booking-id">ID: {booking.id}</div>
        </div>
      </div>

      <div className="booking-card-body">
        <div className="booking-details-grid">
          <div className="booking-detail">
            <span className="label">📅 Date</span>
            <span className="value">{formatBookingDate(booking.date)}</span>
          </div>

          <div className="booking-detail">
            <span className="label">⏰ Time</span>
            <span className="value">
              {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
            </span>
          </div>

          <div className="booking-detail">
            <span className="label">👤 Guest</span>
            <span className="value">{booking.customerName}</span>
          </div>

          <div className="booking-detail">
            <span className="label">📞 Phone</span>
            <span className="value">{booking.customerPhone}</span>
          </div>

          <div className="booking-detail">
            <span className="label">💰 Amount</span>
            <span className="value amount">
              {formatPrice(booking.totalAmount)}
            </span>
          </div>

          <div className="booking-detail">
            <span className="label">💳 Payment</span>
            <span className={`value payment-${booking.paymentStatus}`}>
              {booking.paymentStatus.charAt(0).toUpperCase() +
                booking.paymentStatus.slice(1)}
            </span>
          </div>
        </div>

        {booking.notes && (
          <div className="booking-notes">
            <strong>Notes:</strong> {booking.notes}
          </div>
        )}

        <div className="booking-timestamps">
          <small>
            Booked on:{" "}
            {new Date(booking.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </small>
        </div>
      </div>

      <div className="booking-card-actions">
        <Link to={`/customer/turf/${turf.id}`} className="action-btn secondary">
          View Turf
        </Link>

        {booking.status === "pending" && (
          <button className="action-btn info" disabled>
            Awaiting Confirmation
          </button>
        )}

        {canCancelBooking() && (
          <button
            className="action-btn danger"
            onClick={() => setShowCancelConfirm(true)}
          >
            Cancel Booking
          </button>
        )}

        {booking.status === "confirmed" &&
          new Date(booking.date) >= new Date() && (
            <button className="action-btn success" disabled>
              Confirmed ✓
            </button>
          )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div
          className="modal-overlay"
          onClick={() => setShowCancelConfirm(false)}
        >
          <div className="cancel-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cancel Booking</h3>
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p>Are you sure you want to cancel this booking?</p>
              <div className="cancel-details">
                <p>
                  <strong>{turf.name}</strong>
                </p>
                <p>
                  {formatBookingDate(booking.date)} at{" "}
                  {booking.timeSlot.startTime}
                </p>
                <p className="refund-info">
                  ⚠️ Cancellation charges may apply based on the cancellation
                  policy.
                </p>
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="action-btn secondary"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={isLoading}
                className="action-btn danger"
              >
                {isLoading ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingCard;
