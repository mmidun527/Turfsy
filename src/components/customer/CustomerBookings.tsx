import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";
import BookingCard from "./BookingCard";
import {
  getCustomerBookings,
  filterBookings,
  sortBookings,
} from "../../services/bookingService";
import type { Booking, BookingStatus } from "../../types/booking.types";
import "./CustomerBookings.css";

interface FilterState {
  status?: BookingStatus;
  dateRange?: "upcoming" | "past" | "today";
  search?: string;
}

const CustomerBookings: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    status: undefined,
    dateRange: undefined,
    search: "",
  });
  const [sortBy, setSortBy] = useState<"date" | "status" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      if (user?.id) {
        const userBookings = getCustomerBookings(user.id);
        setBookings(userBookings);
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
    const filtered = filterBookings(bookings, {
      status: filters.status,
      dateRange: filters.dateRange,
      search: filters.search,
    });
    return sortBookings(filtered, sortBy, sortOrder);
  }, [bookings, filters, sortBy, sortOrder]);

  const bookingStats = useMemo(() => {
    return {
      total: bookings.length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      pending: bookings.filter((b) => b.status === "pending").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
      totalSpent: bookings
        .filter((b) => b.status !== "cancelled")
        .reduce((sum, b) => sum + b.totalAmount, 0),
    };
  }, [bookings]);

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === "" ? undefined : value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: undefined,
      dateRange: undefined,
      search: "",
    });
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="customer-bookings-container">
      {/* Header */}
      <div className="bookings-header">
        <h1>My Bookings</h1>
        <p>Manage and track all your turf bookings</p>
      </div>

      {/* Stats Cards */}
      <div className="booking-stats">
        <div className="stat-card">
          <div className="stat-number">{bookingStats.total}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
        <div className="stat-card confirmed">
          <div className="stat-number">{bookingStats.confirmed}</div>
          <div className="stat-label">Confirmed</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-number">{bookingStats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card completed">
          <div className="stat-number">{bookingStats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card total-spent">
          <div className="stat-number">
            ₹{bookingStats.totalSpent.toLocaleString()}
          </div>
          <div className="stat-label">Total Spent</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="booking-filters">
        <div className="filters-row">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search bookings..."
              value={filters.search || ""}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select
              value={filters.status || ""}
              onChange={(e) =>
                handleFilterChange("status", e.target.value || undefined)
              }
              className="filter-select"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-group">
            <select
              value={filters.dateRange || ""}
              onChange={(e) =>
                handleFilterChange("dateRange", e.target.value || undefined)
              }
              className="filter-select"
            >
              <option value="">All Dates</option>
              <option value="today">Today</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past</option>
            </select>
          </div>

          <div className="sort-group">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split("-");
                setSortBy(newSortBy as "date" | "status" | "amount");
                setSortOrder(newSortOrder as "asc" | "desc");
              }}
              className="sort-select"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
              <option value="status-asc">Status A-Z</option>
            </select>
          </div>

          {(filters.status || filters.dateRange || filters.search) && (
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          )}
        </div>
      </div>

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
          filteredAndSortedBookings.map((booking: Booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onBookingUpdate={loadBookings}
            />
          ))
        ) : (
          <div className="no-bookings">
            <div className="no-bookings-icon">📅</div>
            <h3>No bookings found</h3>
            {bookings.length === 0 ? (
              <div>
                <p>You haven't made any bookings yet.</p>
                <button
                  onClick={() => (window.location.href = "/customer/browse")}
                  className="browse-turfs-btn"
                >
                  Browse Turfs
                </button>
              </div>
            ) : (
              <div>
                <p>No bookings match your current filters.</p>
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

export default CustomerBookings;
