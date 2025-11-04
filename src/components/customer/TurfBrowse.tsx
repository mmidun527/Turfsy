import React, { useState, useEffect, useMemo } from "react";
import TurfCard from "../shared/TurfCard";
import {
  mockTurfs,
  searchTurfs,
  getTurfsByCity,
  getTurfsBySport,
} from "../../services/mockData";
import type { Turf, TurfFilters } from "../../types/turf.types";
import "./TurfBrowse.css";

const TurfBrowse: React.FC = () => {
  const [turfs, setTurfs] = useState<Turf[]>(mockTurfs);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<TurfFilters>({});
  const [sortBy, setSortBy] = useState<"price" | "rating" | "name">("rating");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isLoading, setIsLoading] = useState(false);

  const cities = [
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Chennai",
    "Kolkata",
    "Hyderabad",
  ];
  const sports = [
    "Football",
    "Cricket",
    "Basketball",
    "Tennis",
    "Badminton",
    "Volleyball",
  ];
  const amenities = [
    "Parking",
    "Washroom",
    "Change Room",
    "First Aid",
    "Water Facility",
    "Lighting",
  ];

  // Filter and sort turfs
  const filteredAndSortedTurfs = useMemo(() => {
    let result = [...turfs];

    // Apply search query
    if (searchQuery) {
      result = searchTurfs(searchQuery);
    }

    // Apply filters
    if (filters.city) {
      result = result.filter((turf) => turf.location.city === filters.city);
    }

    if (filters.sports && filters.sports.length > 0) {
      result = result.filter((turf) =>
        filters.sports!.some((sport) => turf.sports.includes(sport))
      );
    }

    if (filters.priceRange) {
      result = result.filter(
        (turf) =>
          turf.pricing.hourlyRate >= filters.priceRange!.min &&
          turf.pricing.hourlyRate <= filters.priceRange!.max
      );
    }

    if (filters.rating) {
      result = result.filter((turf) => turf.rating >= filters.rating!);
    }

    if (filters.amenities && filters.amenities.length > 0) {
      result = result.filter((turf) =>
        filters.amenities!.every((amenity) => turf.amenities.includes(amenity))
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.pricing.hourlyRate - b.pricing.hourlyRate;
        case "rating":
          return b.rating - a.rating;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return result;
  }, [turfs, searchQuery, filters, sortBy]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (key: keyof TurfFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery("");
  };

  return (
    <div className="turf-browse-container">
      <div className="browse-header">
        <h1>Discover Amazing Turfs</h1>
        <p>Find the perfect venue for your next game</p>
      </div>

      {/* Search and Filters */}
      <div className="search-filter-section">
        <div className="search-bar">
          <div className="search-input-container">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search turfs by name, location, or sport..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="search-input"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="clear-search-btn"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="filters-container">
          <div className="filter-group">
            <label>City</label>
            <select
              value={filters.city || ""}
              onChange={(e) =>
                handleFilterChange("city", e.target.value || undefined)
              }
              className="filter-select"
            >
              <option value="">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Sports</label>
            <div className="checkbox-filters">
              {sports.map((sport) => (
                <label key={sport} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters.sports?.includes(sport) || false}
                    onChange={(e) => {
                      const currentSports = filters.sports || [];
                      const newSports = e.target.checked
                        ? [...currentSports, sport]
                        : currentSports.filter((s) => s !== sport);
                      handleFilterChange(
                        "sports",
                        newSports.length > 0 ? newSports : undefined
                      );
                    }}
                  />
                  {sport}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Price Range (per hour)</label>
            <div className="price-range">
              <input
                type="number"
                placeholder="Min"
                value={filters.priceRange?.min || ""}
                onChange={(e) => {
                  const min = e.target.value
                    ? parseInt(e.target.value)
                    : undefined;
                  handleFilterChange(
                    "priceRange",
                    min
                      ? {
                          min,
                          max: filters.priceRange?.max || 2000,
                        }
                      : undefined
                  );
                }}
                className="price-input"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.priceRange?.max || ""}
                onChange={(e) => {
                  const max = e.target.value
                    ? parseInt(e.target.value)
                    : undefined;
                  handleFilterChange(
                    "priceRange",
                    max
                      ? {
                          min: filters.priceRange?.min || 0,
                          max,
                        }
                      : undefined
                  );
                }}
                className="price-input"
              />
            </div>
          </div>

          <div className="filter-group">
            <label>Minimum Rating</label>
            <select
              value={filters.rating || ""}
              onChange={(e) =>
                handleFilterChange(
                  "rating",
                  e.target.value ? parseFloat(e.target.value) : undefined
                )
              }
              className="filter-select"
            >
              <option value="">Any Rating</option>
              <option value="4.0">4+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>

          {Object.keys(filters).length > 0 && (
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="results-header">
        <div className="results-info">
          <span className="results-count">
            {filteredAndSortedTurfs.length} turf
            {filteredAndSortedTurfs.length !== 1 ? "s" : ""} found
          </span>
          {searchQuery && (
            <span className="search-info">for "{searchQuery}"</span>
          )}
        </div>

        <div className="view-controls">
          <div className="sort-control">
            <label>Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "price" | "rating" | "name")
              }
              className="sort-select"
            >
              <option value="rating">Rating</option>
              <option value="price">Price</option>
              <option value="name">Name</option>
            </select>
          </div>

          <div className="view-mode-toggle">
            <button
              className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              ⊞
            </button>
            <button
              className={`view-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              ☰
            </button>
          </div>
        </div>
      </div>

      {/* Turfs Grid */}
      <div className={`turfs-container ${viewMode}`}>
        {filteredAndSortedTurfs.length > 0 ? (
          filteredAndSortedTurfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} />
          ))
        ) : (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No turfs found</h3>
            <p>Try adjusting your search or filters to find more results.</p>
            <button onClick={clearFilters} className="reset-btn">
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TurfBrowse;
