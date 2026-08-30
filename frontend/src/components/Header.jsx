import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="home-header">
      <div className="header-left">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo showSubtitle />
        </Link>
      </div>

      {/* Hamburger – mobile only */}
      <button
        className="mobile-menu-toggle"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {mobileMenuOpen ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Public nav */}
      <nav className={`home-nav ${mobileMenuOpen ? "open" : ""}`}>
        <Link to="/"          className={isActive("/")          ? "active" : ""}>Home</Link>
        <Link to="/track"      className={isActive("/track")      ? "active" : ""}>Track Status</Link>
        <Link to="/awareness" className={isActive("/awareness") ? "active" : ""}>Awareness Hub</Link>
        <Link to="/about"     className={isActive("/about")     ? "active" : ""}>About</Link>
        <Link to="/contact"   className={isActive("/contact")   ? "active" : ""}>Contact</Link>
      </nav>

      {/* Auth actions */}
      <div className="header-actions">
        {user ? (
          <>
            {/* Show dashboard shortcut when logged in */}
            <Link
              to={user.role === "admin" ? "/admin-dashboard" : "/student-dashboard"}
              className="login-button"
            >
              My Dashboard
            </Link>
            <button className="register-button logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login"    className="login-button">Login</Link>
            <Link to="/register" className="register-button">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;