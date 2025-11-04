import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import OwnerBookingCard from "./OwnerBookingCard";
import {
  getOwnerBookings,
  getBookingStats,
} from "../../services/ownerBookingService";
import type { Booking, BookingStatus } from "../../types/booking.types";
import "./OwnerBookings.css";

interface FilterState {
  status?: BookingStatus | "all";
  dateRange?: "today" | "upcoming" | "past" | "all";
  search?: string;
}

const OwnerBookings: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    status: "all",
    dateRange: "all",
    search: "",
  });
  const [sortBy, setSortBy] = useState<"date" | "status" | "amount">("date");

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      if (user?.id) {
        const ownerBookings = getOwnerBookings(user.id);
        setBookings(ownerBookings);
      }
    } catch (error) {
      console.error("Error loading bookings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [user?.id]);

  const filteredAndSortedBookings = useMemo(() => {
    let filtered = [...bookings];

    // Filter by status
    if (filters.status && filters.status !== "all") {
      filtered = filtered.filter(
        (booking) => booking.status === filters.status
      );
    }

    // Filter by date range
    if (filters.dateRange && filters.dateRange !== "all") {
      const today = new Date().toISOString().split("T")[0];

      switch (filters.dateRange) {
        case "today":
          filtered = filtered.filter((booking) => booking.date === today);
          break;
        case "upcoming":
          filtered = filtered.filter((booking) => booking.date >= today);
          break;
        case "past":
          filtered = filtered.filter((booking) => booking.date < today);
          break;
      }
    }

    // Filter by search query
    if (filters.search) {
      const query = filters.search.toLowerCase();
      filtered = filtered.filter(
        (booking) =>
          booking.customerName.toLowerCase().includes(query) ||
          booking.customerPhone.includes(query) ||
          booking.notes?.toLowerCase().includes(query)
      );
    }

    // Sort bookings
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          const dateComparison =
            new Date(b.date).getTime() - new Date(a.date).getTime();
          if (dateComparison === 0) {
            return a.timeSlot.startTime.localeCompare(b.timeSlot.startTime);
          }
          return dateComparison;
        case "status":
          const statusOrder = {
            pending: 0,
            confirmed: 1,
            completed: 2,
            cancelled: 3,
          };
          return (
            statusOrder[a.status as keyof typeof statusOrder] -
            statusOrder[b.status as keyof typeof statusOrder]
          );
        case "amount":
          return b.totalAmount - a.totalAmount;
        default:
          return 0;
      }
    });

    return filtered;
  }, [bookings, filters, sortBy]);

  const bookingStats = useMemo(() => {
    if (!user?.id) return null;
    return getBookingStats(user.id);
  }, [bookings, user?.id]);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: "all",
      dateRange: "all",
      search: "",
    });
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading booking requests...</p>
      </div>
    );
  }

  return (
    <div className="owner-bookings-container">
      {/* Header */}
      <div className="bookings-header">
        <h1>Booking Management</h1>
        <p>Manage customer booking requests and track your business</p>
      </div>

      {/* Stats Cards */}
      {bookingStats && (
        <div className="booking-stats">
          <div className="stat-card total">
            <div className="stat-number">{bookingStats.total}</div>
            <div className="stat-label">Total Requests</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-number">{bookingStats.pending}</div>
            <div className="stat-label">Pending Approval</div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-number">{bookingStats.confirmed}</div>
            <div className="stat-label">Confirmed</div>
          </div>
          <div className="stat-card revenue">
            <div className="stat-number">
              ₹{bookingStats.thisMonthRevenue.toLocaleString()}
            </div>
            <div className="stat-label">This Month Revenue</div>
          </div>
          <div className="stat-card pending-revenue">
            <div className="stat-number">
              ₹{bookingStats.pendingRevenue.toLocaleString()}
            </div>
            <div className="stat-label">Pending Revenue</div>
          </div>
        </div>
      )}

      {/* Filters and Controls */}
      <div className="booking-filters">
        <div className="filters-row">
          <div className="search-section">
            <input
              type="text"
              placeholder="Search by customer name, phone, or notes..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-section">
            <select
              value={filters.status || "all"}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={filters.dateRange || "all"}
              onChange={(e) => handleFilterChange("dateRange", e.target.value)}
              className="filter-select"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "date" | "status" | "amount")
              }
              className="filter-select"
            >
              <option value="date">Sort by Date</option>
              <option value="status">Sort by Status</option>
              <option value="amount">Sort by Amount</option>
            </select>
          </div>

          {(filters.status !== "all" ||
            filters.dateRange !== "all" ||
            filters.search) && (
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {bookingStats && bookingStats.pending > 0 && (
        <div className="quick-actions">
          <div className="action-alert">
            <span className="alert-icon">⏰</span>
            <span className="alert-text">
              You have {bookingStats.pending} booking request
              {bookingStats.pending > 1 ? "s" : ""} waiting for approval
            </span>
            <button
              onClick={() => handleFilterChange("status", "pending")}
              className="action-alert-btn"
            >
              Review Now
            </button>
          </div>
        </div>
      )}

      {/* Results Info */}
      <div className="results-info">
        <span className="results-count">
          {filteredAndSortedBookings.length} booking
          {filteredAndSortedBookings.length !== 1 ? "s" : ""} found
        </span>
        {filters.search && (
          <span className="search-info">for "{filters.search}"</span>
        )}
      </div>

      {/* Bookings List */}
      <div className="bookings-list">
        {filteredAndSortedBookings.length > 0 ? (
          filteredAndSortedBookings.map((booking) => (
            <OwnerBookingCard
              key={booking.id}
              booking={booking}
              onUpdate={loadBookings}
            />
          ))
        ) : (
          <div className="no-bookings">
            <div className="no-bookings-icon">📋</div>
            <h3>No booking requests found</h3>
            {bookings.length === 0 ? (
              <div>
                <p>You haven't received any booking requests yet.</p>
                <p>Make sure your turfs are active and visible to customers.</p>
              </div>
            ) : (
              <div>
                <p>No bookings match your current search or filter criteria.</p>
                <button onClick={clearFilters} className="reset-filters-btn">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerBookings;
