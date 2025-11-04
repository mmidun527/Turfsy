import React from "react";
import OwnerTurfs from "./components/owner/OwnerTurfs";
import CustomerBookings from "./components/customer/CustomerBookings";
import TurfDetails from "./components/customer/TurfDetails";
import TurfBrowse from "./components/customer/TurfBrowse";
import TurfForm from "./components/owner/TurfForm";
import OwnerBookings from "./components/owner/OwnerBookings";
import OwnerAnalytics from "./components/owner/OwnerAnalytics";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Login from "./components/Login";
import Register from "./components/Register";
import Header from "./components/shared/Header";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import CustomerDashboard from "./components/customer/CustomerDashboard";
import OwnerDashboard from "./components/owner/OwnerDashboard";
import "./App.css";
import { NotificationProvider } from "./contexts/NotificationContext";
import NotificationToast from "./components/shared/NotificationToast";

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="App">
            <Header />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Customer Routes */}
                <Route
                  path="/customer/dashboard"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/browse"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <TurfBrowse />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/turf/:turfId"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <TurfDetails />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/bookings"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <CustomerBookings />
                    </ProtectedRoute>
                  }
                />
                {/* Protected Owner Routes */}
                <Route
                  path="/owner/dashboard"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/turfs"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <OwnerTurfs />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/turf/add"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <TurfForm />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/turf/edit/:turfId"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <TurfForm />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/bookings"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <OwnerBookings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/analytics"
                  element={
                    <ProtectedRoute requiredRole="turf_owner">
                      <OwnerAnalytics />
                    </ProtectedRoute>
                  }
                />
                {/* Default redirects */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </main>
            <NotificationToast />
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
