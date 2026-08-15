import React from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "./Footer.css";

function Footer() {
  return (
    <footer className="sentra-footer">
      <div className="footer-container">
        <div className="footer-brand-col">
          <Logo showSubtitle />
          <p className="footer-description">
            Empowering educational institutions with transparent, secure, and prompt incident reporting & response management.
          </p>
          <div className="footer-helpline-badge">
            <span className="helpline-icon">📞</span>
            <div>
              <span className="helpline-label">24/7 Campus Safety Line</span>
              <strong>1-800-SENTRA-SAFE</strong>
            </div>
          </div>
        </div>

        <div className="footer-links-group">
          <div className="footer-col">
            <h4>Product</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/report-incident">Report Anonymously</Link></li>
              <li><Link to="/student-dashboard">Student Portal</Link></li>
              <li><Link to="/admin-dashboard">Admin Portal</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Resources</h4>
            <ul>
              <li><Link to="/awareness">Awareness Hub</Link></li>
              <li><Link to="/awareness">Campus Policies</Link></li>
              <li><Link to="/awareness">Helpline Contacts</Link></li>
              <li><Link to="/awareness">Prevention Guides</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
              <li><Link to="/forgot-password">Forgot Password</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Sentra Safety System. All rights reserved.</p>
        <div className="footer-bottom-links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Service</a>
          <a href="#security">Security Overview</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
