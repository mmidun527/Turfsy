import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import type { RegisterFormData, UserRole } from "../types/auth.types";
import UserTypeSelection from "./UserTypeSelection";
import "./Auth.css";

const Register: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch("password");

  // Sports options for customers
  const sportsOptions = [
    "Football",
    "Cricket",
    "Basketball",
    "Tennis",
    "Badminton",
    "Volleyball",
    "Hockey",
  ];

  // Indian cities for location
  const cities = [
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Chennai",
    "Kolkata",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
    "Kochi",
    "Coimbatore",
  ];

  const onSubmit = async (data: RegisterFormData) => {
    if (!selectedRole) {
      setRegisterError("Please select your account type");
      return;
    }

    setIsLoading(true);
    setRegisterError("");
    setSuccessMessage("");

    try {
      // Check if user already exists
      const existingUser = localStorage.getItem(data.email);
      if (existingUser) {
        setRegisterError("User with this email already exists");
        setIsLoading(false);
        return;
      }

      // Prepare user data based on role
      const baseUserData = {
        id: Date.now().toString(),
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        role: selectedRole,
        createdAt: new Date().toISOString(),
      };

      let userData;
      if (selectedRole === "customer") {
        userData = {
          ...baseUserData,
          favoritesSports: data.favoritesSports || [],
          location: {
            city: data.city || "",
            area: data.area || "",
          },
        };
      } else {
        userData = {
          ...baseUserData,
          businessName: data.businessName || "",
          businessLicense: data.businessLicense || "",
          turfs: [],
        };
      }

      localStorage.setItem(data.email, JSON.stringify(userData));

      setSuccessMessage("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      setRegisterError("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card register-card">
        <h2>Create Your Account</h2>

        {!selectedRole ? (
          <UserTypeSelection
            selectedRole={selectedRole}
            onRoleSelect={setSelectedRole}
          />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            {/* Role Change Button */}
            <div className="role-display">
              <span>
                Joining as:{" "}
                <strong>
                  {selectedRole === "customer" ? "Customer" : "Turf Owner"}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="change-role-btn"
              >
                Change
              </button>
            </div>

            {/* Common Fields */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name *</label>
                <input
                  type="text"
                  id="firstName"
                  {...register("firstName", {
                    required: "First name is required",
                    minLength: {
                      value: 2,
                      message: "First name must be at least 2 characters",
                    },
                  })}
                  className={errors.firstName ? "error" : ""}
                />
                {errors.firstName && (
                  <span className="error-message">
                    {errors.firstName.message}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Last Name *</label>
                <input
                  type="text"
                  id="lastName"
                  {...register("lastName", {
                    required: "Last name is required",
                    minLength: {
                      value: 2,
                      message: "Last name must be at least 2 characters",
                    },
                  })}
                  className={errors.lastName ? "error" : ""}
                />
                {errors.lastName && (
                  <span className="error-message">
                    {errors.lastName.message}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                className={errors.email ? "error" : ""}
              />
              {errors.email && (
                <span className="error-message">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                placeholder="e.g., +91 9876543210"
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^[\+]?[(]?[\+]?[0-9]{1,3}[)]?[-\s\.]?[0-9]{8,15}$/,
                    message: "Invalid phone number",
                  },
                })}
                className={errors.phone ? "error" : ""}
              />
              {errors.phone && (
                <span className="error-message">{errors.phone.message}</span>
              )}
            </div>

            {/* Role-specific fields */}
            {selectedRole === "customer" && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="city">City</label>
                    <select
                      id="city"
                      {...register("city")}
                      className="form-select"
                    >
                      <option value="">Select City</option>
                      {cities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="area">Area</label>
                    <input
                      type="text"
                      id="area"
                      placeholder="e.g., Andheri, Koramangala"
                      {...register("area")}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Favorite Sports (Select multiple)</label>
                  <div className="checkbox-group">
                    {sportsOptions.map((sport) => (
                      <label key={sport} className="checkbox-label">
                        <input
                          type="checkbox"
                          value={sport}
                          {...register("favoritesSports")}
                        />
                        {sport}
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {selectedRole === "turf_owner" && (
              <>
                <div className="form-group">
                  <label htmlFor="businessName">Business/Turf Name *</label>
                  <input
                    type="text"
                    id="businessName"
                    placeholder="e.g., Green Valley Sports Complex"
                    {...register("businessName", {
                      required:
                        selectedRole === "turf_owner"
                          ? "Business name is required"
                          : false,
                    })}
                    className={errors.businessName ? "error" : ""}
                  />
                  {errors.businessName && (
                    <span className="error-message">
                      {errors.businessName.message}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="businessLicense">
                    Business License Number
                  </label>
                  <input
                    type="text"
                    id="businessLicense"
                    placeholder="Optional - for verification"
                    {...register("businessLicense")}
                  />
                </div>
              </>
            )}

            {/* Password Fields */}
            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                type="password"
                id="password"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                    message:
                      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
                  },
                })}
                className={errors.password ? "error" : ""}
              />
              {errors.password && (
                <span className="error-message">{errors.password.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                type="password"
                id="confirmPassword"
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (value) =>
                    value === password || "Passwords do not match",
                })}
                className={errors.confirmPassword ? "error" : ""}
              />
              {errors.confirmPassword && (
                <span className="error-message">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            {registerError && (
              <div className="error-message">{registerError}</div>
            )}
            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <button type="submit" disabled={isLoading} className="auth-button">
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}

        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
