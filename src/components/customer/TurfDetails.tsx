import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useNotifications } from "../../contexts/NotificationContext";
import { mockTurfs } from "../../services/mockData";
import {
  generateTimeSlots,
  formatPrice,
  formatDate,
  getNextAvailableDates,
} from "../../services/timeSlotService";
import ReviewSection from "../shared/ReviewSection";
import type { Turf } from "../../types/turf.types";
import type { BookingFormData, TimeSlot } from "../../types/booking.types";
import "./TurfDetails.css";

const TurfDetails: React.FC = () => {
  const { turfId } = useParams<{ turfId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotifications();

  const [turf, setTurf] = useState<Turf | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingData, setBookingData] = useState<BookingFormData>({
    date: "",
    startTime: "",
    duration: 1,
    customerName: user?.firstName + " " + user?.lastName || "",
    customerPhone: "",
    notes: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Find turf by ID
    const foundTurf = mockTurfs.find((t) => t.id === turfId);
    if (foundTurf) {
      setTurf(foundTurf);
      // Set first available date
      const availableDates = getNextAvailableDates(foundTurf);
      if (availableDates.length > 0) {
        setSelectedDate(availableDates[0]);
      }
    } else {
      showError("Turf Not Found", "The requested turf could not be found.");
      navigate("/customer/browse");
    }
  }, [turfId, navigate, showError]);

  useEffect(() => {
    if (turf && selectedDate) {
      // Generate time slots for selected date
      const existingBookings = JSON.parse(
        localStorage.getItem("bookings") || "[]"
      );
      const slots = generateTimeSlots(turf, selectedDate, existingBookings);
      setTimeSlots(slots);
    }
  }, [turf, selectedDate]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    showSuccess("Date Updated", `Selected ${formatDate(date)}`);
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    if (!slot.isAvailable) {
      showWarning(
        "Slot Unavailable",
        "This time slot is already booked. Please select another time."
      );
      return;
    }

    setSelectedSlot(slot);
    setBookingData((prev: BookingFormData) => ({
      ...prev,
      date: selectedDate,
      startTime: slot.startTime,
    }));
    setShowBookingModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validate form data
      if (
        !bookingData.customerName.trim() ||
        !bookingData.customerPhone.trim()
      ) {
        showError("Missing Information", "Please fill in all required fields.");
        setIsLoading(false);
        return;
      }

      if (bookingData.customerPhone.length < 10) {
        showError("Invalid Phone", "Please enter a valid phone number.");
        setIsLoading(false);
        return;
      }

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const bookingRequest = {
        id: Date.now().toString(),
        turfId: turf!.id,
        customerId: user!.id,
        date: bookingData.date,
        timeSlot: {
          startTime: selectedSlot!.startTime,
          endTime: selectedSlot!.endTime,
        },
        duration: bookingData.duration,
        totalAmount: selectedSlot!.price * bookingData.duration,
        customerName: bookingData.customerName,
        customerPhone: bookingData.customerPhone,
        notes: bookingData.notes,
        status: "pending" as const,
        paymentStatus: "pending" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Save to localStorage (simulate backend)
      const existingBookings = JSON.parse(
        localStorage.getItem("bookings") || "[]"
      );
      existingBookings.push(bookingRequest);
      localStorage.setItem("bookings", JSON.stringify(existingBookings));

      // Show success notification
      showSuccess(
        "Booking Request Submitted!",
        `Your booking for ${turf!.name} on ${formatDate(selectedDate)} at ${
          selectedSlot!.startTime
        } is pending approval. You'll receive confirmation shortly.`
      );

      setShowBookingModal(false);

      // Refresh time slots to reflect the new booking
      const updatedSlots = generateTimeSlots(
        turf!,
        selectedDate,
        existingBookings
      );
      setTimeSlots(updatedSlots);

      // Reset form
      setBookingData((prev: BookingFormData) => ({
        ...prev,
        notes: "",
      }));
    } catch (error) {
      console.error("Booking error:", error);
      showError(
        "Booking Failed",
        "Unable to submit your booking request. Please try again or contact support if the problem persists."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src =
      "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800&h=600&fit=crop";
    showWarning(
      "Image Load Error",
      "Some images failed to load. Using fallback images."
    );
  };

  if (!turf) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading turf details...</p>
      </div>
    );
  }

  const availableDates = getNextAvailableDates(turf);

  return (
    <div className="turf-details-container">
      {/* Header */}
      <div className="turf-details-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back
        </button>
        <h1>{turf.name}</h1>
        <div className="turf-rating-location">
          <div className="rating-display">
            <span className="stars">{"★".repeat(Math.floor(turf.rating))}</span>
            <span className="rating-text">
              {turf.rating} ({turf.totalReviews} reviews)
            </span>
          </div>
          <div className="location-display">
            📍 {turf.location.address}, {turf.location.area},{" "}
            {turf.location.city}
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="image-gallery">
        <div className="main-image">
          <img
            src={turf.images[selectedImage]}
            alt={turf.name}
            onError={handleImageError}
          />
        </div>
        <div className="thumbnail-gallery">
          {turf.images.map((image, index) => (
            <img
              key={index}
              src={image}
              alt={`${turf.name} ${index + 1}`}
              className={`thumbnail ${selectedImage === index ? "active" : ""}`}
              onClick={() => setSelectedImage(index)}
              onError={handleImageError}
            />
          ))}
        </div>
      </div>

      <div className="turf-details-content">
        {/* Left Column - Details */}
        <div className="turf-info-section">
          {/* Description */}
          <div className="info-card">
            <h2>About This Turf</h2>
            <p>{turf.description}</p>
          </div>

          {/* Sports */}
          <div className="info-card">
            <h3>Sports Available</h3>
            <div className="sports-list">
              {turf.sports.map((sport) => (
                <span key={sport} className="sport-badge">
                  {sport}
                </span>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="info-card">
            <h3>Amenities</h3>
            <div className="amenities-grid">
              {Object.entries(turf.features).map(([feature, available]) => (
                <div
                  key={feature}
                  className={`amenity-item ${
                    available ? "available" : "unavailable"
                  }`}
                >
                  <span className="amenity-icon">
                    {available ? "✅" : "❌"}
                  </span>
                  <span className="amenity-name">
                    {feature
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase())}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rules */}
          <div className="info-card">
            <h3>Rules & Regulations</h3>
            <ul className="rules-list">
              {turf.rules.map((rule, index) => (
                <li key={index}>{rule}</li>
              ))}
            </ul>
          </div>

          {/* Operating Hours */}
          <div className="info-card">
            <h3>Operating Hours</h3>
            <div className="operating-hours">
              <p>
                <strong>Open:</strong> {turf.availability.opensAt} -{" "}
                {turf.availability.closesAt}
              </p>
              <p>
                <strong>Days:</strong>{" "}
                {turf.availability.daysOpen.length === 7
                  ? "All days"
                  : turf.availability.daysOpen
                      .map(
                        (day) =>
                          ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day]
                      )
                      .join(", ")}
              </p>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="reviews-wrapper">
            <ReviewSection turfId={turf.id} turfName={turf.name} />
          </div>
        </div>

        {/* Right Column - Booking */}
        <div className="booking-section">
          <div className="booking-card">
            <div className="pricing-display">
              <span className="base-price">
                {formatPrice(turf.pricing.hourlyRate)}
              </span>
              <span className="price-unit">per hour</span>
              {turf.pricing.peakHourMultiplier && (
                <div className="peak-info">
                  Peak hours:{" "}
                  {formatPrice(
                    turf.pricing.hourlyRate * turf.pricing.peakHourMultiplier
                  )}
                </div>
              )}
            </div>

            {/* Date Selection */}
            <div className="date-selection">
              <h3>Select Date</h3>
              <div className="date-picker">
                {availableDates.slice(0, 7).map((date) => {
                  const dateObj = new Date(date);
                  const isSelected = selectedDate === date;
                  return (
                    <button
                      key={date}
                      className={`date-btn ${isSelected ? "selected" : ""}`}
                      onClick={() => handleDateChange(date)}
                    >
                      <span className="day">
                        {dateObj.toLocaleDateString("en", { weekday: "short" })}
                      </span>
                      <span className="date">{dateObj.getDate()}</span>
                    </button>
                  );
                })}
              </div>
              {selectedDate && (
                <p className="selected-date">{formatDate(selectedDate)}</p>
              )}
            </div>

            {/* Time Slots */}
            {selectedDate && (
              <div className="time-slots-section">
                <h3>Available Time Slots</h3>
                <div className="time-slots-grid">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.startTime}
                      className={`time-slot ${
                        !slot.isAvailable ? "unavailable" : ""
                      } ${slot.isPeakHour ? "peak" : ""}`}
                      onClick={() => handleSlotSelect(slot)}
                      disabled={!slot.isAvailable}
                    >
                      <div className="slot-time">{slot.startTime}</div>
                      <div className="slot-price">
                        {formatPrice(slot.price)}
                      </div>
                      {slot.isPeakHour && (
                        <div className="peak-badge">Peak</div>
                      )}
                    </button>
                  ))}
                </div>
                {timeSlots.filter((slot) => slot.isAvailable).length === 0 && (
                  <p className="no-slots">No slots available for this date</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedSlot && (
        <div
          className="modal-overlay"
          onClick={() => setShowBookingModal(false)}
        >
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirm Booking</h2>
              <button
                onClick={() => setShowBookingModal(false)}
                className="close-btn"
              >
                ✕
              </button>
            </div>

            <div className="booking-summary">
              <h3>{turf.name}</h3>
              <p>📅 {formatDate(selectedDate)}</p>
              <p>
                ⏰ {selectedSlot.startTime} - {selectedSlot.endTime}
              </p>
              <p>💰 {formatPrice(selectedSlot.price)} per hour</p>
            </div>

            <form onSubmit={handleBookingSubmit} className="booking-form">
              <div className="form-group">
                <label>Duration (hours) *</label>
                <select
                  value={bookingData.duration}
                  onChange={(e) =>
                    setBookingData((prev: BookingFormData) => ({
                      ...prev,
                      duration: parseInt(e.target.value),
                    }))
                  }
                  required
                >
                  <option value={1}>1 hour</option>
                  <option value={2}>2 hours</option>
                  <option value={3}>3 hours</option>
                </select>
              </div>

              <div className="form-group">
                <label>Your Name *</label>
                <input
                  type="text"
                  value={bookingData.customerName}
                  onChange={(e) =>
                    setBookingData((prev: BookingFormData) => ({
                      ...prev,
                      customerName: e.target.value,
                    }))
                  }
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={bookingData.customerPhone}
                  onChange={(e) =>
                    setBookingData((prev: BookingFormData) => ({
                      ...prev,
                      customerPhone: e.target.value,
                    }))
                  }
                  required
                  placeholder="Enter 10-digit phone number"
                  pattern="[0-9]{10}"
                  minLength={10}
                />
              </div>

              <div className="form-group">
                <label>Special Notes (Optional)</label>
                <textarea
                  value={bookingData.notes}
                  onChange={(e) =>
                    setBookingData((prev: BookingFormData) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  placeholder="Any special requirements or notes..."
                  rows={3}
                  maxLength={500}
                />
                <div className="char-count">
                  {bookingData.notes?.length || 0}/500 characters
                </div>
              </div>

              <div className="total-amount">
                <strong>
                  Total Amount:{" "}
                  {formatPrice(selectedSlot.price * bookingData.duration)}
                </strong>
              </div>

              <div className="booking-terms">
                <p className="terms-text">
                  ℹ️ Your booking request will be sent to the turf owner for
                  approval. You'll receive confirmation within 24 hours.
                </p>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="confirm-btn"
                >
                  {isLoading ? "Submitting..." : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TurfDetails;
