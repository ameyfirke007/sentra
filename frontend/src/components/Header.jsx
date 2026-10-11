import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location.pathname === "/";
  const isActive = (path) => location.pathname === path;

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (isHome) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    navigate(`/${sectionId}`);
  };

  const handleReportClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (!user) {
      navigate("/login", { state: { from: "/report-incident", reason: "report" } });
    } else {
      navigate("/report-incident");
    }
  };

  const handleStudentPortal = () => {
    setMobileMenuOpen(false);
    if (user && user.role === "student") {
      navigate("/student-dashboard");
    } else {
      navigate("/login", { state: { from: "/student-dashboard" } });
    }
  };

  const handleStaffPortal = () => {
    setMobileMenuOpen(false);
    if (user && (user.role === "staff" || user.role === "admin")) {
      navigate("/staff-dashboard");
    } else {
      navigate("/login", { state: { from: "/staff-dashboard" } });
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="home-header">
      <div className="header-left">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo showSubtitle />
        </Link>
      </div>

      {/* Hamburger Menu Toggle (Mobile) */}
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

      {/* Main Navigation (Hidden for Staff and Admin accounts) */}
      {(!user || (user.role !== "staff" && user.role !== "admin")) && (
        <nav className={`home-nav ${mobileMenuOpen ? "open" : ""}`}>
          <Link
            to="/"
            className={isActive("/") ? "active" : ""}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </Link>

          <a
            href="#awareness"
            className={isActive("/awareness") ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("awareness");
            }}
          >
            Awareness
          </a>

          <a
            href="#track-incident"
            className={isActive("/track") ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("track-incident");
            }}
          >
            Track Incidents
          </a>

          <a href="#report-incident" onClick={handleReportClick}>
            Report Incidents
          </a>

          <a
            href="#contact"
            className={isActive("/contact") ? "active" : ""}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("contact");
            }}
          >
            Contact
          </a>
        </nav>
      )}

      {/* Right Side Actions */}
      <div className="header-actions">
        {user ? (
          <>
            <button
              onClick={() => {
                if (user.role === "admin") navigate("/admin-dashboard");
                else if (user.role === "staff") navigate("/staff-dashboard");
                else navigate("/student-dashboard");
              }}
              className="login-button"
            >
              {user.role === "admin"
                ? "Admin Portal"
                : user.role === "staff"
                ? "Staff Portal"
                : "Student Portal"}
            </button>
            <button className="register-button logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button className="nav-portal-btn" onClick={handleStudentPortal}>
              Student Portal
            </button>
            <button className="nav-portal-btn" onClick={handleStaffPortal}>
              Staff Portal
            </button>
            <Link to="/login" className="login-button">
              Login
            </Link>
            <Link to="/register" className="register-button">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;