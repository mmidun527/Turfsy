import React, { useState } from "react";
import { Link } from "react-router-dom";
import { mockTurfs } from "../../services/mockData";
import { updateBookingStatus } from "../../services/ownerBookingService";
import { formatPrice } from "../../services/bookingService";
import type { Booking, BookingStatus } from "../../types/booking.types";
import "./OwnerBookingCard.css";

interface OwnerBookingCardProps {
  booking: Booking;
  onUpdate: () => void;
}

const OwnerBookingCard: React.FC<OwnerBookingCardProps> = ({
  booking,
  onUpdate,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showActionModal, setShowActionModal] = useState<
    "approve" | "reject" | null
  >(null);
  const [ownerNotes, setOwnerNotes] = useState("");

  const turf = mockTurfs.find((t) => t.id === booking.turfId);

  const handleStatusUpdate = async (status: BookingStatus) => {
    setIsLoading(true);
    try {
      const success = updateBookingStatus(booking.id, status, ownerNotes);
      if (success) {
        onUpdate();
        setShowActionModal(null);
        setOwnerNotes("");
      } else {
        alert("Failed to update booking status");
      }
    } catch (error) {
      alert("Error updating booking status");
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
      year: "numeric",
    });
  };

  const isUpcoming = () => {
    const bookingDateTime = new Date(
      `${booking.date}T${booking.timeSlot.startTime}`
    );
    return bookingDateTime > new Date();
  };

  const canModifyBooking = () => {
    return booking.status === "pending" && isUpcoming();
  };

  if (!turf) {
    return (
      <div className="owner-booking-card">
        <div className="booking-error">
          <p>Turf information not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="owner-booking-card">
      <div className="booking-card-header">
        <div className="booking-info-section">
          <div className="turf-basic-info">
            <h3 className="turf-name">{turf.name}</h3>
            <p className="booking-date">{formatBookingDate(booking.date)}</p>
          </div>

          <div className="booking-time">
            <span className="time-slot">
              {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
            </span>
            <span className="duration">{booking.duration}h</span>
          </div>
        </div>

        <div className="booking-status-section">
          <span className={`booking-status ${getStatusColor(booking.status)}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
          <div className="booking-amount">
            {formatPrice(booking.totalAmount)}
          </div>
        </div>
      </div>

      <div className="booking-card-body">
        <div className="customer-info">
          <div className="customer-details">
            <h4>Customer Information</h4>
            <div className="customer-grid">
              <div className="customer-field">
                <span className="label">👤 Name:</span>
                <span className="value">{booking.customerName}</span>
              </div>
              <div className="customer-field">
                <span className="label">📞 Phone:</span>
                <span className="value">{booking.customerPhone}</span>
              </div>
              <div className="customer-field">
                <span className="label">💳 Payment:</span>
                <span className={`value payment-${booking.paymentStatus}`}>
                  {booking.paymentStatus.charAt(0).toUpperCase() +
                    booking.paymentStatus.slice(1)}
                </span>
              </div>
              <div className="customer-field">
                <span className="label">📅 Booked:</span>
                <span className="value">
                  {new Date(booking.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {booking.notes && (
          <div className="customer-notes">
            <h4>Customer Notes</h4>
            <p>{booking.notes}</p>
          </div>
        )}

        {(booking as any).ownerNotes && (
          <div className="owner-notes">
            <h4>Your Notes</h4>
            <p>{(booking as any).ownerNotes}</p>
          </div>
        )}
      </div>

      <div className="booking-card-actions">
        <Link
          to={`/customer/turf/${turf.id}`}
          target="_blank"
          className="action-btn secondary"
        >
          👁️ View Turf
        </Link>

        {canModifyBooking() && (
          <>
            <button
              onClick={() => setShowActionModal("approve")}
              className="action-btn success"
            >
              ✅ Approve
            </button>
            <button
              onClick={() => setShowActionModal("reject")}
              className="action-btn danger"
            >
              ❌ Reject
            </button>
          </>
        )}

        {booking.status === "confirmed" && isUpcoming() && (
          <button
            onClick={() => handleStatusUpdate("completed")}
            disabled={isLoading}
            className="action-btn info"
          >
            ✓ Mark Complete
          </button>
        )}
      </div>

      {/* Action Modal */}
      {showActionModal && (
        <div className="modal-overlay" onClick={() => setShowActionModal(null)}>
          <div className="action-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {showActionModal === "approve"
                  ? "Approve Booking"
                  : "Reject Booking"}
              </h3>
              <button
                onClick={() => setShowActionModal(null)}
                className="close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="booking-summary">
                <p>
                  <strong>{booking.customerName}</strong>
                </p>
                <p>{turf.name}</p>
                <p>
                  {formatBookingDate(booking.date)} •{" "}
                  {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
                </p>
                <p className="amount">{formatPrice(booking.totalAmount)}</p>
              </div>

              <div className="notes-section">
                <label htmlFor="ownerNotes">
                  {showActionModal === "approve"
                    ? "Approval Message (Optional)"
                    : "Rejection Reason (Optional)"}
                </label>
                <textarea
                  id="ownerNotes"
                  value={ownerNotes}
                  onChange={(e) => setOwnerNotes(e.target.value)}
                  placeholder={
                    showActionModal === "approve"
                      ? "Welcome message or special instructions..."
                      : "Reason for rejection..."
                  }
                  rows={3}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                onClick={() => setShowActionModal(null)}
                className="action-btn secondary"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleStatusUpdate(
                    showActionModal === "approve" ? "confirmed" : "cancelled"
                  )
                }
                disabled={isLoading}
                className={`action-btn ${
                  showActionModal === "approve" ? "success" : "danger"
                }`}
              >
                {isLoading
                  ? showActionModal === "approve"
                    ? "Approving..."
                    : "Rejecting..."
                  : showActionModal === "approve"
                  ? "Approve Booking"
                  : "Reject Booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerBookingCard;
