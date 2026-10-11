import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./DashboardNavbar.css";

function DashboardNavbar({
  title,
  subtitle,
  onOpenProfile,
  onToggleSidebar,
  isSidebarOpen = false,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  // Fetch real notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      // If notifications not supported yet or error, silent fail
      console.warn("Notifications load error:", err.message);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    API.get("/notifications")
      .then((res) => {
        if (!isMounted) return;
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch((err) => {
        console.warn("Notifications load error:", err.message);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await API.patch("/notifications/read-all");
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all read:", err);
    }
  };

  const formatNotificationDateTime = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";

    const datePart = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    return `${datePart} • ${timePart}`;
  };

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.role === "admin"
    ? "AU"
    : "SU";

  const roleLabel =
    user.role === "admin"
      ? "Administrator"
      : user.role === "staff"
      ? "Staff Member"
      : "Student";

  return (
    <header className="dashboard-navbar">
      <div className="navbar-left-group">
        {onToggleSidebar && (
          <button
            type="button"
            className={`hamburger-btn ${isSidebarOpen ? "active" : ""}`}
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? "Close navigation sidebar" : "Open navigation sidebar"}
            title="Toggle Navigation Menu (☰)"
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>
        )}
        <div className="navbar-title">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      <div className="navbar-right">
        {/* Notification bell */}
        <div className="notification-wrapper" ref={notifRef} style={{ position: "relative" }}>
          <button
            className="notification-button"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              fetchNotifications();
            }}
            style={{ position: "relative" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "4px",
                  right: "4px",
                  background: "#ef4444",
                  color: "#fff",
                  fontSize: "0.7rem",
                  fontWeight: "bold",
                  borderRadius: "50%",
                  width: "18px",
                  height: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {notifOpen && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: "0.5rem",
                width: "min(340px, 92vw)",
                maxHeight: "380px",
                background: "#fff",
                borderRadius: "10px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                border: "1px solid #e2e8f0",
                zIndex: 1000,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  padding: "0.8rem 1rem",
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong style={{ fontSize: "0.95rem", color: "#1e293b" }}>Notifications</strong>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#4f46e5",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div style={{ overflowY: "auto", flex: 1, maxHeight: "300px" }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: "2rem 1rem", textAlign: "center", color: "#64748b", fontSize: "0.9rem" }}>
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      style={{
                        padding: "0.85rem 1rem",
                        borderBottom: "1px solid #f1f5f9",
                        background: n.isRead ? "#fff" : "#f0fdf4",
                        fontSize: "0.85rem",
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 600,
                          color: "#1e293b",
                          marginBottom: "0.2rem",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "0.5rem",
                        }}
                      >
                        <span>{n.title}</span>
                        {!n.isRead && (
                          <span
                            style={{
                              width: "7px",
                              height: "7px",
                              borderRadius: "50%",
                              background: "#22c55e",
                              flexShrink: 0,
                              marginTop: "5px",
                            }}
                            title="Unread"
                          />
                        )}
                      </div>
                      <div style={{ color: "#475569", lineHeight: 1.4, fontSize: "0.82rem" }}>{n.message}</div>
                      <div
                        style={{
                          fontSize: "0.74rem",
                          color: "#64748b",
                          marginTop: "0.35rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <span style={{ fontSize: "0.75rem", opacity: 0.8 }}>🕒</span>
                        <span>{formatNotificationDateTime(n.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User dropdown */}
        <div className="user-dropdown-wrapper" ref={dropdownRef}>
          <button
            className="user-chip"
            onClick={() => setDropdownOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            <div className={`user-avatar ${user.role === "admin" ? "admin-avatar" : ""}`}>
              {initials}
            </div>
            <div className="user-chip-text">
              <strong>{user.name}</strong>
              <span>{roleLabel}</span>
            </div>
            <svg
              className={`chevron ${dropdownOpen ? "open" : ""}`}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <div className={`user-avatar lg ${user.role === "admin" ? "admin-avatar" : ""}`}>
                  {initials}
                </div>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.username || user.email}</span>
                </div>
              </div>

              <div className="dropdown-divider" />

              <button
                className="dropdown-item logout-item"
                onClick={handleLogout}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default DashboardNavbar;
