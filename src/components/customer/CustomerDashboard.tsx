import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import type { Customer } from "../../types/auth.types";
import "./CustomerDashboard.css";

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const customer = user as Customer;

  // Mock data - will be replaced with real data later
  const recentBookings = [
    {
      id: "1",
      turfName: "Green Valley Sports Complex",
      date: "2025-09-12",
      time: "14:00 - 15:00",
      status: "confirmed",
    },
    {
      id: "2",
      turfName: "City Sports Arena",
      date: "2025-09-10",
      time: "16:00 - 17:00",
      status: "completed",
    },
  ];

  const quickStats = {
    totalBookings: 12,
    upcomingBookings: 3,
    favoritesTurfs: 5,
    totalSpent: 2400,
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {customer.firstName}! 👋</h1>
        <p>Ready to book your next game?</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{quickStats.totalBookings}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{quickStats.upcomingBookings}</div>
          <div className="stat-label">Upcoming</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{quickStats.favoritesTurfs}</div>
          <div className="stat-label">Favorite Turfs</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">₹{quickStats.totalSpent}</div>
          <div className="stat-label">Total Spent</div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <Link to="/customer/browse" className="action-btn primary">
              🔍 Browse Turfs
            </Link>
            <Link to="/customer/bookings" className="action-btn">
              📅 View Bookings
            </Link>
            <Link to="/customer/favorites" className="action-btn">
              ❤️ My Favorites
            </Link>
            <Link to="/customer/profile" className="action-btn">
              👤 Edit Profile
            </Link>
          </div>
        </div>

        <div className="recent-bookings">
          <div className="section-header">
            <h2>Recent Bookings</h2>
            <Link to="/customer/bookings" className="view-all-link">
              View All →
            </Link>
          </div>

          <div className="bookings-list">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-info">
                  <h3>{booking.turfName}</h3>
                  <p>
                    {booking.date} • {booking.time}
                  </p>
                </div>
                <div className={`booking-status ${booking.status}`}>
                  {booking.status.charAt(0).toUpperCase() +
                    booking.status.slice(1)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="favorite-sports">
          <h2>Your Favorite Sports</h2>
          <div className="sports-tags">
            {customer.favoritesSports?.map((sport) => (
              <span key={sport} className="sport-tag">
                {sport}
              </span>
            )) || <p className="no-sports">No favorite sports selected</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
