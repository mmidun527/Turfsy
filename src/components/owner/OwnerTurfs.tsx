import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import OwnerTurfCard from "./OwnerTurfCard";
import { getOwnerTurfs } from "../../services/ownerTurfService";
import type { Turf } from "../../types/turf.types";
import "./OwnerTurfs.css";

const OwnerTurfs: React.FC = () => {
  const { user } = useAuth();
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadTurfs = async () => {
    setIsLoading(true);
    try {
      if (user?.id) {
        // Combine mock data with localStorage data for demo
        const ownerTurfs = getOwnerTurfs(user.id);
        const storedTurfs = JSON.parse(
          localStorage.getItem("ownerTurfs") || "[]"
        );
        const userStoredTurfs = storedTurfs.filter(
          (t: Turf) => t.ownerId === user.id
        );

        setTurfs([...ownerTurfs, ...userStoredTurfs]);
      }
    } catch (error) {
      console.error("Error loading turfs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTurfs();
  }, [user?.id]);

  const filteredTurfs = turfs.filter((turf) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && turf.isActive) ||
      (filter === "inactive" && !turf.isActive);

    const matchesSearch =
      turf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      turf.location.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      turf.sports.some((sport) =>
        sport.toLowerCase().includes(searchQuery.toLowerCase())
      );

    return matchesFilter && matchesSearch;
  });

  const turfStats = {
    total: turfs.length,
    active: turfs.filter((t) => t.isActive).length,
    inactive: turfs.filter((t) => !t.isActive).length,
    totalRevenue: turfs.reduce((sum, turf) => {
      const bookings = JSON.parse(localStorage.getItem("bookings") || "[]");
      const turfBookings = bookings.filter((b: any) => b.turfId === turf.id);
      return (
        sum +
        turfBookings
          .filter((b: any) => b.status !== "cancelled")
          .reduce((bookingSum: number, b: any) => bookingSum + b.totalAmount, 0)
      );
    }, 0),
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your turfs...</p>
      </div>
    );
  }

  return (
    <div className="owner-turfs-container">
      {/* Header */}
      <div className="turfs-header">
        <div className="header-content">
          <h1>My Turfs</h1>
          <p>Manage your turf listings and track performance</p>
        </div>
        <Link to="/owner/turf/add" className="add-turf-btn">
          ➕ Add New Turf
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="turfs-stats">
        <div className="stat-card">
          <div className="stat-number">{turfStats.total}</div>
          <div className="stat-label">Total Turfs</div>
        </div>
        <div className="stat-card active">
          <div className="stat-number">{turfStats.active}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-card inactive">
          <div className="stat-number">{turfStats.inactive}</div>
          <div className="stat-label">Inactive</div>
        </div>
        <div className="stat-card revenue">
          <div className="stat-number">
            ₹{turfStats.totalRevenue.toLocaleString()}
          </div>
          <div className="stat-label">Total Revenue</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="turfs-filters">
        <div className="search-section">
          <input
            type="text"
            placeholder="Search turfs by name, location, or sport..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-section">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All Turfs ({turfs.length})
          </button>
          <button
            className={`filter-btn ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Active ({turfStats.active})
          </button>
          <button
            className={`filter-btn ${filter === "inactive" ? "active" : ""}`}
            onClick={() => setFilter("inactive")}
          >
            Inactive ({turfStats.inactive})
          </button>
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <span className="results-count">
          {filteredTurfs.length} turf{filteredTurfs.length !== 1 ? "s" : ""}{" "}
          found
        </span>
        {searchQuery && (
          <span className="search-info">for "{searchQuery}"</span>
        )}
      </div>

      {/* Turfs List */}
      <div className="turfs-list">
        {filteredTurfs.length > 0 ? (
          filteredTurfs.map((turf) => (
            <OwnerTurfCard key={turf.id} turf={turf} onUpdate={loadTurfs} />
          ))
        ) : (
          <div className="no-turfs">
            <div className="no-turfs-icon">🏟️</div>
            <h3>No turfs found</h3>
            {turfs.length === 0 ? (
              <div>
                <p>
                  You haven't added any turfs yet. Start by adding your first
                  turf!
                </p>
                <Link to="/owner/turf/add" className="add-first-turf-btn">
                  ➕ Add Your First Turf
                </Link>
              </div>
            ) : (
              <div>
                <p>No turfs match your current search or filter criteria.</p>
                <button
                  onClick={() => {
                    setFilter("all");
                    setSearchQuery("");
                  }}
                  className="reset-filters-btn"
                >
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

export default OwnerTurfs;
