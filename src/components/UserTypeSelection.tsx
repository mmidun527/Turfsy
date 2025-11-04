import React from "react";
import type { UserRole } from "../types/auth.types";
import "./UserTypeSelection.css";

interface UserTypeSelectionProps {
  selectedRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
}

const UserTypeSelection: React.FC<UserTypeSelectionProps> = ({
  selectedRole,
  onRoleSelect,
}) => {
  return (
    <div className="user-type-selection">
      <h3>I want to join as:</h3>
      <div className="role-options">
        <div
          className={`role-card ${
            selectedRole === "customer" ? "selected" : ""
          }`}
          onClick={() => onRoleSelect("customer")}
        >
          <div className="role-icon">🏃‍♂️</div>
          <h4>Customer</h4>
          <p>Book and play at amazing turfs</p>
          <ul>
            <li>Discover nearby turfs</li>
            <li>Book slots easily</li>
            <li>Rate and review</li>
            <li>Manage bookings</li>
          </ul>
        </div>

        <div
          className={`role-card ${
            selectedRole === "turf_owner" ? "selected" : ""
          }`}
          onClick={() => onRoleSelect("turf_owner")}
        >
          <div className="role-icon">🏟️</div>
          <h4>Turf Owner</h4>
          <p>List your turf and earn revenue</p>
          <ul>
            <li>List multiple turfs</li>
            <li>Manage bookings</li>
            <li>Set pricing & availability</li>
            <li>Track revenue</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserTypeSelection;
