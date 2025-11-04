import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "./Header.css";

const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDashboardPath = () => {
    return user?.role === "customer"
      ? "/customer/dashboard"
      : "/owner/dashboard";
  };

  return (
    <header className="app-header">
      <div className="header-container">
        <Link to={isAuthenticated ? getDashboardPath() : "/"} className="logo">
          <span className="logo-icon">🏟️</span>
          <span className="logo-text">TurfConnect</span>
        </Link>

        <nav className="header-nav">
          {isAuthenticated ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="user-role">
                  {user?.role === "customer" ? "Customer" : "Turf Owner"}
                </span>
              </div>

              <div className="nav-links">
                <Link to={getDashboardPath()} className="nav-link">
                  Dashboard
                </Link>

                {user?.role === "customer" && (
                  <>
                    <Link to="/customer/browse" className="nav-link">
                      Browse Turfs
                    </Link>
                    <Link to="/customer/bookings" className="nav-link">
                      My Bookings
                    </Link>
                  </>
                )}

                {user?.role === "turf_owner" && (
                  <>
                    <Link to="/owner/dashboard" className="nav-link">
                      Dashboard
                    </Link>
                    <Link to="/owner/turfs" className="nav-link">
                      My Turfs
                    </Link>
                    <Link to="/owner/bookings" className="nav-link">
                      Bookings
                    </Link>
                    <Link to="/owner/analytics" className="nav-link">
                      Analytics
                    </Link>
                  </>
                )}

                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-link register-link">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
