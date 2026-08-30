import React from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";

function Sidebar({ role = "student" }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Logo showSubtitle={false} />
          {role === "admin" && <span className="admin-badge">Admin</span>}
        </Link>
      </div>

      <nav className="sidebar-nav">
        {role === "student" ? (
          <>
            <Link 
              to="/student-dashboard" 
              className={`nav-item ${isActive("/student-dashboard") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </span>
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/report-incident" 
              className={`nav-item ${isActive("/report-incident") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="9" r="2" stroke="currentColor" strokeWidth="2" />
                  <path d="M9 16H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span>Report Incident</span>
            </Link>

            <Link 
              to="/student-dashboard" 
              className={`nav-item ${isActive("/my-reports") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                  <path d="M9 8H15M9 12H15M9 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span>My Reports</span>
            </Link>

            <Link 
              to="/track" 
              className={`nav-item ${isActive("/track") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <span>Track Status</span>
            </Link>

            <Link 
              to="/awareness" 
              className={`nav-item ${isActive("/awareness") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <span>Awareness Hub</span>
            </Link>
          </>
        ) : (
          <>
            <Link 
              to="/admin-dashboard" 
              className={`nav-item ${isActive("/admin-dashboard") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </span>
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/admin-dashboard" 
              className={`nav-item ${isActive("/admin-reports") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                  <path d="M9 8H15M9 12H15M9 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span>All Reports</span>
            </Link>

            <Link 
              to="/awareness" 
              className={`nav-item ${isActive("/awareness") ? "active" : ""}`}
            >
              <span className="nav-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z" stroke="currentColor" strokeWidth="2" />
                  <path d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <span>Awareness Hub</span>
            </Link>
          </>
        )}

        <div className="sidebar-divider" />

        <Link to="/" className="nav-item">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </span>
          <span>Back to Home</span>
        </Link>
      </nav>
    </aside>
  );
}

export default Sidebar;