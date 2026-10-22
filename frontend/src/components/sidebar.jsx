import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

function Sidebar({
  role = "student",
  activeTab = "dashboard",
  onSelectTab,
  onProfileClick,
  isOpen = false,
  onClose,
  staffCount,
  studentCount,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (onSelectTab) {
      onSelectTab("dashboard");
    } else {
      const target = role === "admin" ? "/admin-dashboard" : role === "staff" ? "/staff-dashboard" : "/student-dashboard";
      navigate(target);
    }
    if (onClose) {
      onClose();
    }
  };

  const handleLogout = async () => {
    if (onClose) {
      onClose();
    }
    await logout();
    navigate("/", { replace: true });
  };

  const isTabActive = (tabKey, routePath) => {
    if (onSelectTab) {
      return activeTab === tabKey;
    }
    return location.pathname === routePath;
  };

  const handleItemClick = (e, tabKey, routePath) => {
    if (onSelectTab) {
      e.preventDefault();
      onSelectTab(tabKey);
      if (onClose) {
        onClose();
      }
    } else if (routePath) {
      if (onClose) {
        onClose();
      }
      navigate(routePath);
    }
  };

  return (
    <>
      {/* Semi-transparent backdrop when sidebar is open */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
        {/* Top Header Row with Logo and Close Button */}
        <div className="sidebar-header-row">
          <div className="sidebar-logo">
            <a
              href="#dashboard"
              onClick={handleLogoClick}
              style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
            >
              <Logo showSubtitle={false} />
              {role === "admin" && <span className="admin-badge">Admin</span>}
              {role === "staff" && <span className="admin-badge" style={{ background: "#4f46e5" }}>Staff</span>}
            </a>
          </div>

          {onClose && (
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation sidebar"
              title="Close navigation"
            >
              ✕
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {role === "student" && (
            <>
              {/* 1. Dashboard */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "dashboard", "/student-dashboard")}
                className={`nav-item ${isTabActive("dashboard", "/student-dashboard") ? "active" : ""}`}
                style={{ background: isTabActive("dashboard", "/student-dashboard") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Dashboard</span>
              </button>

              {/* 2. Report Incident */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "report", "/report-incident")}
                className={`nav-item ${isTabActive("report", "/report-incident") ? "active" : ""}`}
                style={{ background: isTabActive("report", "/report-incident") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <circle cx="12" cy="9" r="2" />
                    <path d="M9 16H15" strokeLinecap="round" />
                  </svg>
                </span>
                <span>Report Incident</span>
              </button>

              {/* 3. My Reports */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "reports", "/student-dashboard")}
                className={`nav-item ${isTabActive("reports", "/student-dashboard") ? "active" : ""}`}
                style={{ background: isTabActive("reports", "/student-dashboard") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8H15M9 12H15M9 16H13" strokeLinecap="round" />
                  </svg>
                </span>
                <span>My Reports</span>
              </button>

              {/* 4. Awareness Hub */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "awareness", "/awareness")}
                className={`nav-item ${isTabActive("awareness", "/awareness") ? "active" : ""}`}
                style={{ background: isTabActive("awareness", "/awareness") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z" />
                    <path d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z" />
                  </svg>
                </span>
                <span>Awareness Hub</span>
              </button>

              {/* 5. Contact */}
              <button
                type="button"
                onClick={() => {
                  if (onClose) onClose();
                  navigate("/contact");
                }}
                className={`nav-item ${isTabActive("contact", "/contact") ? "active" : ""}`}
                style={{ background: isTabActive("contact", "/contact") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 6L12 13L2 6" />
                  </svg>
                </span>
                <span>Contact</span>
              </button>

              {/* 6. Profile */}
              <button
                type="button"
                onClick={() => {
                  if (onProfileClick) onProfileClick();
                  if (onClose) onClose();
                }}
                className="nav-item"
                style={{ background: "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <span>Profile</span>
              </button>
            </>
          )}

          {role === "staff" && (
            <>
              {/* 1. Dashboard */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "dashboard", "/staff-dashboard")}
                className={`nav-item ${isTabActive("dashboard", "/staff-dashboard") ? "active" : ""}`}
                style={{ background: isTabActive("dashboard", "/staff-dashboard") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z" strokeLinejoin="round" />
                  </svg>
                </span>
                <span>Dashboard</span>
              </button>

              {/* 2. Report Incident */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "report", "/report-incident")}
                className={`nav-item ${isTabActive("report", "/report-incident") ? "active" : ""}`}
                style={{ background: isTabActive("report", "/report-incident") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M12 8v8M8 12h8" strokeLinecap="round" />
                  </svg>
                </span>
                <span>Report Incident</span>
              </button>

              {/* 3. Awareness Hub */}
              <button
                type="button"
                onClick={(e) => handleItemClick(e, "awareness", "/awareness")}
                className={`nav-item ${isTabActive("awareness", "/awareness") ? "active" : ""}`}
                style={{ background: isTabActive("awareness", "/awareness") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z" />
                    <path d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z" />
                  </svg>
                </span>
                <span>Awareness Hub</span>
              </button>

              {/* 4. Staff Incident Center (Only Incidents) */}
              <button
                type="button"
                className={`nav-item ${isTabActive("incidents", "/staff-dashboard") ? "active" : ""}`}
                onClick={(e) => handleItemClick(e, "incidents", "/staff-dashboard")}
                style={{ background: isTabActive("incidents", "/staff-dashboard") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 9h18M9 21V9" />
                  </svg>
                </span>
                <span>Incident Center</span>
              </button>

              {/* 5. Contact */}
              <button
                type="button"
                onClick={() => {
                  if (onClose) onClose();
                  navigate("/contact");
                }}
                className={`nav-item ${isTabActive("contact", "/contact") ? "active" : ""}`}
                style={{ background: isTabActive("contact", "/contact") ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
              >
                <span className="nav-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 6L12 13L2 6" />
                  </svg>
                </span>
                <span>Contact</span>
              </button>
            </>
          )}

          {role === "admin" && (
            <AdminSidebarNav
              activeTab={activeTab}
              onSelectTab={onSelectTab}
              onClose={onClose}
              location={location}
              staffCount={staffCount}
              studentCount={studentCount}
            />
          )}

          <div className="sidebar-divider" />

          {/* Logout at bottom */}
          <button
            onClick={handleLogout}
            className="nav-item"
            style={{
              background: "none",
              border: "none",
              width: "100%",
              textAlign: "left",
              cursor: "pointer",
              color: "#ef4444",
              marginTop: "auto",
            }}
          >
            <span className="nav-icon" style={{ color: "#ef4444" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </svg>
            </span>
            <span style={{ fontWeight: 600 }}>Logout</span>
          </button>
        </nav>
      </aside>
    </>
  );
}

function AdminSidebarNav({ activeTab, onSelectTab, onClose, location, staffCount, studentCount }) {
  const [userMgmtOpen, setUserMgmtOpen] = useState(
    activeTab === "staff-mgmt" || activeTab === "student-mgmt"
  );

  const handleClick = (tabKey) => {
    if (onSelectTab) {
      onSelectTab(tabKey);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Dashboard */}
      <button
        type="button"
        onClick={() => handleClick("dashboard")}
        className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
        style={{ background: activeTab === "dashboard" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
      >
        <span className="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z" strokeLinejoin="round" />
          </svg>
        </span>
        <span>Dashboard</span>
      </button>

      {/* Incident Management */}
      <button
        type="button"
        onClick={() => handleClick("incidents")}
        className={`nav-item ${activeTab === "incidents" ? "active" : ""}`}
        style={{ background: activeTab === "incidents" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
      >
        <span className="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </span>
        <span>Incident Centre</span>
      </button>

      {/* User Management (collapsible) */}
      <button
        type="button"
        onClick={() => setUserMgmtOpen((prev) => !prev)}
        className={`nav-item ${activeTab === "staff-mgmt" || activeTab === "student-mgmt" ? "active" : ""}`}
        style={{ background: activeTab === "staff-mgmt" || activeTab === "student-mgmt" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <span>User Management</span>
          {typeof staffCount === "number" && typeof studentCount === "number" && (
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "#2563eb",
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                padding: "1px 7px",
                borderRadius: "10px",
              }}
            >
              {staffCount + studentCount}
            </span>
          )}
        </span>
        <span style={{ fontSize: "12px", transition: "transform 0.2s", transform: userMgmtOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
      </button>

      {userMgmtOpen && (
        <div style={{ paddingLeft: "16px" }}>
          <button
            type="button"
            onClick={() => handleClick("staff-mgmt")}
            className={`nav-item ${activeTab === "staff-mgmt" ? "active" : ""}`}
            style={{ background: activeTab === "staff-mgmt" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer", fontSize: "13px", padding: "8px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="nav-icon" style={{ width: "18px", height: "18px" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <path d="M20 8v6M23 11h-6" />
                </svg>
              </span>
              <span>Staff Management</span>
            </span>
            {typeof staffCount === "number" && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: activeTab === "staff-mgmt" ? "#ffffff" : "#475569",
                  background: activeTab === "staff-mgmt" ? "#2563eb" : "#f1f5f9",
                  padding: "1px 7px",
                  borderRadius: "10px",
                }}
              >
                {staffCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleClick("student-mgmt")}
            className={`nav-item ${activeTab === "student-mgmt" ? "active" : ""}`}
            style={{ background: activeTab === "student-mgmt" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer", fontSize: "13px", padding: "8px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="nav-icon" style={{ width: "18px", height: "18px" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <span>Student Management</span>
            </span>
            {typeof studentCount === "number" && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: activeTab === "student-mgmt" ? "#ffffff" : "#475569",
                  background: activeTab === "student-mgmt" ? "#2563eb" : "#f1f5f9",
                  padding: "1px 7px",
                  borderRadius: "10px",
                }}
              >
                {studentCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Awareness Hub */}
      <button
        type="button"
        onClick={() => handleClick("awareness")}
        className={`nav-item ${activeTab === "awareness" ? "active" : ""}`}
        style={{ background: activeTab === "awareness" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
      >
        <span className="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z" />
            <path d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z" />
          </svg>
        </span>
        <span>Awareness Hub</span>
      </button>

      {/* Contact */}
      <button
        type="button"
        onClick={() => {
          if (onClose) onClose();
          navigate("/contact");
        }}
        className={`nav-item ${location?.pathname === "/contact" ? "active" : ""}`}
        style={{ background: location?.pathname === "/contact" ? "#eff6ff" : "none", border: "none", width: "100%", textAlign: "left", cursor: "pointer" }}
      >
        <span className="nav-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M22 6L12 13L2 6" />
          </svg>
        </span>
        <span>Contact</span>
      </button>
    </>
  );
}

export default Sidebar;