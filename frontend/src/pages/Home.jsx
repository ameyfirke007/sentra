import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // If user is not logged in, bounce them to /login (with context message) instead of
  // the protected route, so they get a clear prompt rather than a silent redirect.
  function handleReportClick(e) {
    if (!user) {
      e.preventDefault();
      navigate("/login", { state: { from: "/report-incident", reason: "report" } });
    }
  }

  return (
    <div className="home-page">
      <Header />

      {/* Hero Section matching the exact reference screenshot styling */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            A Safer Campus,
            <br />
            <span>A Stronger Tomorrow</span>
          </h1>

          <p>
            Report incidents, track progress, and access
            <br />
            safety resources — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/report-incident" className="hero-primary" onClick={handleReportClick}>
              Report Incident
            </Link>

            <Link to="/awareness" className="hero-secondary">
              Learn More
            </Link>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/campus-illustration.png"
            alt="Campus Safety Illustration"
          />
        </div>
      </section>

      {/* Hero Action Cards */}
      <section className="features">
        <Link to="/report-incident" className="feature-card-link" onClick={handleReportClick}>
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 40 40" fill="none">
                <path
                  d="M20 4L33 9V18C33 26 28 32 20 35C12 32 7 26 7 18V9L20 4Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M14 20L18 24L26 16"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h3>Report Safely</h3>
              <p>Submit incidents securely and anonymously.</p>
            </div>
          </div>
        </Link>

        <Link to="/student-dashboard" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 40 40" fill="none">
                <circle
                  cx="18"
                  cy="18"
                  r="8"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M24 24L31 31"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h3>Track Progress</h3>
              <p>Get real-time updates on your report.</p>
            </div>
          </div>
        </Link>

        <Link to="/awareness" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 40 40" fill="none">
                <path
                  d="M5 8C5 6.9 5.9 6 7 6H16C18.2 6 20 7.8 20 10V33C20 30.8 18.2 29 16 29H7C5.9 29 5 28.1 5 27V8Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M35 8C35 6.9 34.1 6 33 6H24C21.8 6 20 7.8 20 10V33C20 30.8 21.8 29 24 29H33C34.1 29 35 28.1 35 27V8Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
            <div>
              <h3>Access Resources</h3>
              <p>Stay informed with safety guidelines and helplines.</p>
            </div>
          </div>
        </Link>
      </section>

      {/* How Sentra Works Section */}
      <section className="section-container workflow-section">
        <div className="section-header">
          <span className="section-tag">Empowering Campus Communities</span>
          <h2>How Sentra Safeguards Your Campus</h2>
          <p>A simple 3-step reporting and resolution lifecycle built for confidentiality and trust.</p>
        </div>

        <div className="workflow-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h4>Submit Confidential Report</h4>
            <p>Students or staff submit an incident via our encrypted form with optional 100% anonymity protection.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h4>Instant Triage & Response</h4>
            <p>Designated safety officers receive notifications and assign instant priority status and review workflow.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h4>Real-time Status Tracking</h4>
            <p>Reporters track progress using unique reference code (e.g., SNT-10245) with live updates.</p>
          </div>
        </div>
      </section>

      {/* Product Preview Section */}
      <section className="section-container preview-section">
        <div className="preview-content">
          <div className="preview-text">
            <span className="section-tag">Integrated Safety Portals</span>
            <h2>Role-Based Portals for Students & Administrators</h2>
            <p>
              Sentra provides streamlined, intuitive interfaces tailored to each stakeholder — ensuring students can report easily and admins can act swiftly.
            </p>
            <ul className="preview-benefits-list">
              <li>
                <span className="check-icon">✓</span>
                <strong>Anonymous Student Portal:</strong> Direct tracking without compromising personal safety.
              </li>
              <li>
                <span className="check-icon">✓</span>
                <strong>Institutional Admin Dashboard:</strong> Comprehensive analytics, incident filtering, and status management.
              </li>
              <li>
                <span className="check-icon">✓</span>
                <strong>Centralized Awareness Hub:</strong> One-stop emergency helplines, campus policies, and safety tips.
              </li>
            </ul>
            <div className="preview-ctas">
              <Link to="/student-dashboard" className="btn-primary">View Student Portal</Link>
              <Link to="/admin-dashboard" className="btn-secondary">View Admin Portal</Link>
            </div>
          </div>

          <div className="preview-card-mockup">
            <div className="mockup-header">
              <div className="mockup-dots">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
              </div>
              <span className="mockup-title">Sentra Safety Dashboard</span>
            </div>
            <div className="mockup-body">
              <div className="mockup-stats-row">
                <div className="mini-stat yellow">
                  <span>Pending</span>
                  <strong>3</strong>
                </div>
                <div className="mini-stat blue">
                  <span>In Review</span>
                  <strong>4</strong>
                </div>
                <div className="mini-stat green">
                  <span>Resolved</span>
                  <strong>5</strong>
                </div>
              </div>
              <div className="mockup-table">
                <div className="mockup-row header">
                  <span>Ref ID</span>
                  <span>Category</span>
                  <span>Status</span>
                </div>
                <div className="mockup-row">
                  <span>SNT-10245</span>
                  <span>Bullying</span>
                  <span className="badge pending">Pending</span>
                </div>
                <div className="mockup-row">
                  <span>SNT-10246</span>
                  <span>Harassment</span>
                  <span className="badge review">In Review</span>
                </div>
                <div className="mockup-row">
                  <span>SNT-10247</span>
                  <span>Safety</span>
                  <span className="badge resolved">Resolved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-banner">
        <div className="cta-content">
          <h2>Ready to Make Your Campus Safer?</h2>
          <p>Report an incident confidentially or access campus safety helplines instantly.</p>
          <div className="cta-buttons">
            <Link to="/report-incident" className="cta-btn-white">Report An Incident Now</Link>
            <Link to="/awareness" className="cta-btn-outline">Explore Awareness Hub</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;