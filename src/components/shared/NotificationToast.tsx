import React, { useEffect, useState } from "react";
import { useNotifications } from "../../contexts/NotificationContext";
import type { Notification } from "../../contexts/NotificationContext";
import "./NotificationToast.css";

const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useNotifications();

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "ℹ️";
    }
  };

  const handleClose = (id: string) => {
    removeNotification(id);
  };

  if (notifications.length === 0) return null;

  return (
    <div className="notification-container">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onClose={handleClose}
        />
      ))}
    </div>
  );
};

interface NotificationItemProps {
  notification: Notification;
  onClose: (id: string) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClose,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(notification.id);
    }, 300);
  };

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "ℹ️";
    }
  };

  return (
    <div
      className={`notification-toast ${notification.type} ${
        isVisible ? "visible" : ""
      } ${isLeaving ? "leaving" : ""}`}
      onClick={handleClose}
    >
      <div className="notification-icon">
        {getNotificationIcon(notification.type)}
      </div>

      <div className="notification-content">
        <div className="notification-title">{notification.title}</div>
        {notification.message && (
          <div className="notification-message">{notification.message}</div>
        )}
        <div className="notification-time">
          {notification.timestamp.toLocaleTimeString()}
        </div>
      </div>

      <button
        className="notification-close"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
      >
        ✕
      </button>
    </div>
  );
};

export default NotificationToast;
