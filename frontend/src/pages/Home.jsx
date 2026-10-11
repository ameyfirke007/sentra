import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Home.css";

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Track Incident State
  const [trackRefId, setTrackRefId] = useState("");
  const [trackResult, setTrackResult] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState("");

  // Handle track incident submission
  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!trackRefId.trim()) {
      setTrackError("Please enter an Incident / Reference Number (e.g. SNT-2026-10245).");
      return;
    }

    setTrackLoading(true);
    setTrackError("");
    setTrackResult(null);

    try {
      const res = await API.get(`/incidents/track/${trackRefId.trim()}`);
      setTrackResult(res.data.incident);
    } catch (err) {
      console.error("Tracking error:", err);
      const msg =
        err.response?.data?.message ||
        `No incident found with Reference Number: ${trackRefId.trim()}`;
      setTrackError(msg);
    } finally {
      setTrackLoading(false);
    }
  };

  // If user is not logged in, route to /login with prompt
  function handleReportClick(e) {
    if (!user) {
      e.preventDefault();
      navigate("/login", { state: { from: "/report-incident", reason: "report" } });
    }
  }

  const normalizeStatus = (status) => {
    if (status === "In Review" || status === "Under Review" || status === "In Progress") {
      return "In Review";
    }
    if (status === "Resolved" || status === "Dismissed") {
      return "Resolved";
    }
    return "Pending";
  };

  const getTimelineStep = (status) => {
    const norm = normalizeStatus(status);
    switch (norm) {
      case "Pending":
        return 1;
      case "In Review":
        return 2;
      case "Resolved":
        return 3;
      default:
        return 1;
    }
  };

  return (
    <div className="home-page" id="top">
      <Header />

      {/* ── 1. Hero Section ───────────────────────────── */}
      <section className="hero">
        <div className="hero-content">
          <h1>
            A Safer Campus,
            <br />
            <span>A Stronger Tomorrow</span>
          </h1>

          <p>
            Report incidents, track progress, and access safety resources — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/report-incident" className="hero-primary" onClick={handleReportClick}>
              Report Incident
            </Link>

            <a
              href="#how-sentra-works"
              className="hero-secondary"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("how-sentra-works")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Learn More
            </a>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/campus-illustration.png"
            alt="Campus Safety Illustration"
          />
        </div>
      </section>

      {/* ── 2. Quick Feature Cards ────────────────────── */}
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

        <a
          href="#track-incident"
          className="feature-card-link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("track-incident")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <div className="feature-card">
            <div className="feature-icon">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="18" cy="18" r="8" stroke="currentColor" strokeWidth="2.5" />
                <path d="M24 24L31 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h3>Track Progress</h3>
              <p>Get real-time updates on your report.</p>
            </div>
          </div>
        </a>

        <a
          href="#awareness"
          className="feature-card-link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("awareness")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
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
        </a>
      </section>

      {/* ── 3. How SENTRA Works Section ───────────────── */}
      <section className="section-container workflow-section" id="how-sentra-works">
        <div className="section-header">
          <span className="section-tag">Confidential & Verified Process</span>
          <h2>How SENTRA Works</h2>
          <p>The step-by-step incident response lifecycle ensuring campus safety from intake to resolution.</p>
        </div>

        <div className="workflow-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.2rem" }}>
          <div className="step-card">
            <div className="step-number">01</div>
            <h4>Student Reports Incident</h4>
            <p>Student fills in report category, location, priority, and optional evidence with privacy protection.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h4>Backend Creates Incident</h4>
            <p>The secure server processes and encrypts the submission in the institutional database.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h4>Unique Reference Generated</h4>
            <p>A collision-resistant reference number (e.g. SNT-2026-10245) is generated for instant tracking.</p>
          </div>

          <div className="step-card">
            <div className="step-number">04</div>
            <h4>Staff Receives Incident</h4>
            <p>Campus safety officers and staff receive automated system notifications in their portal.</p>
          </div>

          <div className="step-card">
            <div className="step-number">05</div>
            <h4>Staff Reviews & Manages</h4>
            <p>Designated safety officers review details, triage urgency, and assign responsible handlers.</p>
          </div>

          <div className="step-card">
            <div className="step-number">06</div>
            <h4>Staff Updates Status</h4>
            <p>Handlers update progress from Pending to In Review, and Resolved.</p>
          </div>

          <div className="step-card">
            <div className="step-number">07</div>
            <h4>Student Tracks Progress</h4>
            <p>Reporters monitor real-time updates and corrective outcomes using their Reference Number.</p>
          </div>
        </div>
      </section>

      {/* ── 4. Track Incident Section ─────────────────── */}
      <section className="section-container" id="track-incident" style={{ padding: "40px 48px" }}>
        <div className="section-header">
          <span className="section-tag">Public Progress Verification</span>
          <h2>Track Incident Status</h2>
          <p>Check the real-time status of your incident report using your unique Reference Number.</p>
        </div>

        <div style={{ maxWidth: "760px", margin: "0 auto", background: "white", padding: "2rem", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
          <form onSubmit={handleTrackSubmit}>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Enter Reference Number (e.g. SNT-2026-10245)"
                value={trackRefId}
                onChange={(e) => setTrackRefId(e.target.value.toUpperCase())}
                style={{
                  flex: 1,
                  minWidth: "250px",
                  padding: "12px 16px",
                  border: "1.5px solid #cbd5e1",
                  borderRadius: "8px",
                  fontSize: "15px",
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                }}
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="hero-primary"
                style={{ border: "none", cursor: "pointer", padding: "12px 24px", minWidth: "160px" }}
              >
                {trackLoading ? "Searching..." : "Track Incident"}
              </button>
            </div>
          </form>

          {trackError && (
            <div style={{ marginTop: "1rem", padding: "12px 16px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", color: "#dc2626", fontSize: "14px" }}>
              ⚠️ {trackError}
            </div>
          )}

          {trackResult && (
            <div style={{ marginTop: "1.5rem", borderTop: "1px solid #e2e8f0", paddingTop: "1.5rem" }}>
              {/* Stepper */}
              <div style={{ background: "#f8fafc", padding: "1.2rem", borderRadius: "8px", marginBottom: "1.2rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", position: "relative", textAlign: "center" }}>
                  {["Pending", "In Review", "Resolved"].map((stepName, idx) => {
                    const currentStep = getTimelineStep(trackResult.status);
                    const isPassed = currentStep >= idx + 1;
                    return (
                      <div key={stepName} style={{ flex: 1, position: "relative" }}>
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background: isPassed ? "#2563eb" : "#cbd5e1",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 6px",
                            fontWeight: 700,
                            fontSize: "13px",
                          }}
                        >
                          {isPassed ? "✓" : idx + 1}
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: 600, color: isPassed ? "#1e293b" : "#94a3b8" }}>
                          {stepName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Data Display */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", fontSize: "14px" }}>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Reference Number</span>
                  <strong style={{ color: "#2563eb" }}>{trackResult.referenceId}</strong>
                </div>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Category</span>
                  <strong>{trackResult.category}</strong>
                </div>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Priority</span>
                  <strong style={{ color: trackResult.priority === "Critical" || trackResult.priority === "High" ? "#dc2626" : "#2563eb" }}>
                    {trackResult.priority || "Medium"}
                  </strong>
                </div>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Current Status</span>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "3px 8px",
                      borderRadius: "4px",
                      fontWeight: 700,
                      fontSize: "12px",
                      background:
                        normalizeStatus(trackResult.status) === "Resolved"
                          ? "#dcfce7"
                          : normalizeStatus(trackResult.status) === "In Review"
                          ? "#e0e7ff"
                          : "#fef3c7",
                      color:
                        normalizeStatus(trackResult.status) === "Resolved"
                          ? "#15803d"
                          : normalizeStatus(trackResult.status) === "In Review"
                          ? "#3730a3"
                          : "#92400e",
                    }}
                  >
                    {normalizeStatus(trackResult.status)}
                  </span>
                </div>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Location</span>
                  <strong>{trackResult.location}</strong>
                </div>
                <div>
                  <span style={{ color: "#64748b", display: "block", fontSize: "12px" }}>Date Reported</span>
                  <strong>{new Date(trackResult.createdAt).toLocaleDateString()}</strong>
                </div>
              </div>

              {trackResult.assignedTo && trackResult.assignedTo !== "Unassigned" && trackResult.assignedTo !== "Not Assigned" && (
                <div style={{ marginTop: "1rem", background: "#f0fdf4", padding: "10px 14px", borderRadius: "6px", fontSize: "13px", color: "#166534" }}>
                  🛡️ <strong>Assigned Safety Officer:</strong> {trackResult.assignedTo}
                </div>
              )}

              {trackResult.outcome?.summary && (
                <div style={{ marginTop: "1rem", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "12px 16px", borderRadius: "8px" }}>
                  <h5 style={{ margin: "0 0 6px 0", color: "#15803d" }}>Official Institutional Resolution</h5>
                  <p style={{ margin: "0 0 6px 0", fontSize: "13px", color: "#166534" }}>{trackResult.outcome.summary}</p>
                  {trackResult.outcome.actionTaken && (
                    <p style={{ margin: 0, fontSize: "12px", color: "#166534" }}>
                      <strong>Action Taken:</strong> {trackResult.outcome.actionTaken}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── 5. Campus Awareness Section ───────────────── */}
      <section className="section-container" id="awareness" style={{ padding: "40px 48px", background: "#f1f5f9" }}>
        <div className="section-header">
          <span className="section-tag">Campus Safety Resources</span>
          <h2>Awareness & Emergency Guidance</h2>
          <p>Essential guidance, preventive tips, and 24/7 contacts to keep our educational community safe.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
          <div style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
            <h3 style={{ color: "#1e3a8a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🛡️</span> Safety Guidelines
            </h3>
            <ul style={{ paddingLeft: "20px", lineHeight: "1.8", color: "#475569", fontSize: "14px" }}>
              <li>Stay alert when walking through campus at late night hours.</li>
              <li>Keep emergency helpline numbers on speed dial.</li>
              <li>Always report malfunctioning lighting or door locks in residences.</li>
              <li>Use official campus designated transport corridors after 8:00 PM.</li>
            </ul>
          </div>

          <div style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
            <h3 style={{ color: "#1e3a8a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>📞</span> Emergency Helplines
            </h3>
            <ul style={{ listStyle: "none", padding: 0, lineHeight: "2", color: "#475569", fontSize: "14px" }}>
              <li><strong>Campus Control Room:</strong> +1 (800) 555-SAFE</li>
              <li><strong>Medical Emergency Response:</strong> +1 (800) 555-MED1</li>
              <li><strong>Student Counseling Support:</strong> +1 (800) 555-CARE</li>
              <li><strong>Women Helpline / Grievance:</strong> +1 (800) 555-HELP</li>
            </ul>
          </div>

          <div style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
            <h3 style={{ color: "#1e3a8a", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🤝</span> Incident Prevention
            </h3>
            <ul style={{ paddingLeft: "20px", lineHeight: "1.8", color: "#475569", fontSize: "14px" }}>
              <li>Zero-tolerance policy towards hazing, bullying, and harassment.</li>
              <li>Bystander intervention training is accessible via student portal.</li>
              <li>Strict confidentiality guaranteed for all verified whistleblowers.</li>
              <li>Digital harassment awareness for online collegiate forums.</li>
            </ul>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <Link to="/awareness" className="hero-primary" style={{ display: "inline-block" }}>
            Explore Full Awareness Hub
          </Link>
        </div>
      </section>

      {/* ── 6. Contact Section ────────────────────────── */}
      <section className="section-container" id="contact" style={{ padding: "40px 48px" }}>
        <div className="section-header">
          <span className="section-tag">Get in Touch</span>
          <h2>Campus Safety Contact</h2>
          <p>Reach out to the SENTRA campus response administration and emergency dispatchers.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ background: "white", padding: "24px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <h4 style={{ color: "#1e3a8a", marginBottom: "8px" }}>About SENTRA</h4>
            <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
              SENTRA is an integrated campus safety and incident reporting platform designed to foster an inclusive, secure, and supportive educational environment.
            </p>
          </div>

          <div style={{ background: "white", padding: "24px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <h4 style={{ color: "#1e3a8a", marginBottom: "8px" }}>Emergency Dispatch</h4>
            <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
              <strong>24/7 Hotline:</strong> 1-800-SENTRA-SAFE<br />
              <strong>Email:</strong> safety.support@gmail.com<br />
              <strong>Location:</strong> Campus Safety Command Center, Building 4
            </p>
          </div>

          <div style={{ background: "white", padding: "24px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <h4 style={{ color: "#1e3a8a", marginBottom: "8px" }}>Services Provided</h4>
            <ul style={{ paddingLeft: "18px", fontSize: "14px", color: "#475569", lineHeight: "1.7" }}>
              <li>Confidential Incident Reporting</li>
              <li>Real-time Case Triage & Assignment</li>
              <li>Campus Safety Alerts & Awareness</li>
            </ul>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;