import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getOwnerTurfs } from "../../services/ownerTurfService";
import { getBookingStats } from "../../services/ownerBookingService"; // ← Add this import
import type { TurfOwner } from "../../types/auth.types";
import "./OwnerDashboard.css";

const OwnerDashboard: React.FC = () => {
  const { user } = useAuth() as { user: TurfOwner };

  // Business stats calculation
  const businessStats = useMemo(() => {
    if (!user?.id) return { totalTurfs: 0 };

    // Get owner's turfs count
    const ownerTurfs = getOwnerTurfs(user.id);
    const storedTurfs = JSON.parse(localStorage.getItem("ownerTurfs") || "[]");
    const userStoredTurfs = storedTurfs.filter(
      (t: any) => t.ownerId === user.id
    );
    const totalTurfs = ownerTurfs.length + userStoredTurfs.length;

    return {
      totalTurfs,
    };
  }, [user?.id]);

  // Booking stats calculation
  const bookingStats = useMemo(() => {
    if (!user?.id) return null;
    return getBookingStats(user.id);
  }, [user?.id]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user.firstName}!</h1>
        <p>
          Manage your <span className="business-name">{user.businessName}</span>{" "}
          and track your performance
        </p>
      </div>

      {/* Dashboard Stats */}
      {bookingStats && (
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-number">{businessStats.totalTurfs}</div>
            <div className="stat-label">Total Turfs</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{bookingStats.pending}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              ₹{bookingStats.thisMonthRevenue.toLocaleString()}
            </div>
            <div className="stat-label">Monthly Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {Math.round(
                (bookingStats.confirmed / Math.max(bookingStats.total, 1)) * 100
              )}
              %
            </div>
            <div className="stat-label">Approval Rate</div>
          </div>
        </div>
      )}

      <div className="dashboard-content">
        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <Link to="/owner/turf/add" className="action-btn primary">
              ➕ Add New Turf
            </Link>
            <Link to="/owner/turfs" className="action-btn">
              🏟️ Manage Turfs
            </Link>
            <Link to="/owner/bookings" className="action-btn">
              📅 Booking Requests
            </Link>
            <Link to="/owner/analytics" className="action-btn">
              📊 Analytics
            </Link>
          </div>
        </div>

        {/* Business Overview */}
        <div className="business-overview">
          <div className="section-header">
            <h2>Business Overview</h2>
          </div>
          <div className="overview-grid">
            <div className="overview-card">
              <h3>Active Turfs</h3>
              <p>
                {businessStats.totalTurfs} turf
                {businessStats.totalTurfs !== 1 ? "s" : ""} currently listed
              </p>
            </div>
            {bookingStats && (
              <>
                <div className="overview-card">
                  <h3>Today's Bookings</h3>
                  <p>
                    {bookingStats.todayBookings} booking
                    {bookingStats.todayBookings !== 1 ? "s" : ""} scheduled for
                    today
                  </p>
                </div>
                <div className="overview-card">
                  <h3>Pending Requests</h3>
                  <p>
                    {bookingStats.pending} request
                    {bookingStats.pending !== 1 ? "s" : ""} awaiting your
                    response
                  </p>
                </div>
                <div className="overview-card">
                  <h3>This Month</h3>
                  <p>
                    ₹{bookingStats.thisMonthRevenue.toLocaleString()} revenue
                    generated
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
