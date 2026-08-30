import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import API from "../services/api";
import "./ReportIncident.css";

function TrackIncident() {
  const [refId, setRefId] = useState("");
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!refId.trim()) {
      setError("Please enter a valid Reference ID (e.g., SNT-2026-10248).");
      return;
    }

    setLoading(true);
    setError("");
    setIncident(null);
    setSearched(true);

    try {
      const res = await API.get(`/incidents/track/${refId.trim()}`);
      setIncident(res.data.incident);
    } catch (err) {
      console.error("Tracking error:", err);
      const msg =
        err.response?.data?.message ||
        `No incident found with Reference ID: ${refId.trim()}`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case "Pending":
        return 1;
      case "In Review":
        return 2;
      case "Resolved":
        return 3;
      case "Dismissed":
        return -1;
      default:
        return 1;
    }
  };

  const step = incident ? getStatusStep(incident.status) : 0;

  return (
    <div className="home-page">
      <Header />

      <main className="report-incident-container">
        <div className="report-card" style={{ maxWidth: "800px" }}>
          <div className="report-card-header">
            <div className="header-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <div>
              <h2>Track Incident Status</h2>
              <p>Enter your unique Reference ID to check the real-time status of your report.</p>
            </div>
          </div>

          <form onSubmit={handleTrack} style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Enter Reference ID (e.g. SNT-2026-10248)"
                value={refId}
                onChange={(e) => setRefId(e.target.value.toUpperCase())}
                style={{
                  flex: 1,
                  minWidth: "240px",
                  padding: "0.75rem 1rem",
                  border: "1.5px solid #cbd5e1",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                }}
              />
              <button
                type="submit"
                disabled={loading}
                className="submit-btn"
                style={{ minWidth: "140px", margin: 0 }}
              >
                {loading ? "Searching..." : "Track Status"}
              </button>
            </div>
          </form>

          {error && (
            <div className="auth-error-banner" style={{ margin: "0 1.5rem 1.5rem" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {incident && (
            <div style={{ padding: "0 1.5rem 2rem" }}>
              {/* Progress Timeline Stepper */}
              <div style={{ margin: "1.5rem 0 2rem", background: "#f8fafc", padding: "1.5rem", borderRadius: "10px" }}>
                <h4 style={{ marginBottom: "1.2rem", color: "#1e293b" }}>Investigation Lifecycle</h4>
                <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                  {/* Progress Line */}
                  <div
                    style={{
                      position: "absolute",
                      top: "20px",
                      left: "15%",
                      right: "15%",
                      height: "4px",
                      background: "#e2e8f0",
                      zIndex: 1,
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        background: "#4f46e5",
                        width: step === 1 ? "0%" : step === 2 ? "50%" : "100%",
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>

                  {/* Step 1: Received */}
                  <div style={{ position: "relative", zIndex: 2, textAlign: "center", width: "30%" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: step >= 1 ? "#4f46e5" : "#cbd5e1",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 0.5rem",
                        fontWeight: "bold",
                      }}
                    >
                      ✓
                    </div>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: step >= 1 ? "#1e293b" : "#94a3b8" }}>
                      1. Pending Triage
                    </span>
                  </div>

                  {/* Step 2: In Review */}
                  <div style={{ position: "relative", zIndex: 2, textAlign: "center", width: "30%" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: step >= 2 ? "#4f46e5" : "#cbd5e1",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 0.5rem",
                        fontWeight: "bold",
                      }}
                    >
                      {step >= 2 ? "✓" : "2"}
                    </div>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: step >= 2 ? "#1e293b" : "#94a3b8" }}>
                      2. Under Investigation
                    </span>
                  </div>

                  {/* Step 3: Resolved */}
                  <div style={{ position: "relative", zIndex: 2, textAlign: "center", width: "30%" }}>
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: step >= 3 ? "#10b981" : "#cbd5e1",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 0.5rem",
                        fontWeight: "bold",
                      }}
                    >
                      {step >= 3 ? "✓" : "3"}
                    </div>
                    <span style={{ fontSize: "0.85rem", fontWeight: 600, color: step >= 3 ? "#059669" : "#94a3b8" }}>
                      3. Case Resolved
                    </span>
                  </div>
                </div>
              </div>

              {/* Incident Details Card */}
              <div style={{ border: "1px solid #e2e8f0", borderRadius: "8px", padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0, color: "#1e293b" }}>{incident.title}</h3>
                  <span
                    className={`status-badge ${
                      incident.status === "Resolved"
                        ? "resolved"
                        : incident.status === "In Review"
                        ? "review"
                        : "pending"
                    }`}
                  >
                    {incident.status}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Reference Code</span>
                    <strong style={{ color: "#4f46e5", fontSize: "1.1rem" }}>{incident.referenceId}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Category</span>
                    <strong>{incident.category}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Location</span>
                    <strong>{incident.location}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Submitted On</span>
                    <strong>{new Date(incident.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</strong>
                  </div>
                </div>

                {incident.assignedTo && incident.assignedTo !== "Unassigned" && (
                  <div style={{ background: "#eef2ff", padding: "0.8rem", borderRadius: "6px", marginBottom: "1rem" }}>
                    <span style={{ fontSize: "0.85rem", color: "#4338ca" }}>
                      🛡️ <strong>Assigned Investigation Unit:</strong> {incident.assignedTo}
                    </span>
                  </div>
                )}

                {/* Resolution Card if Resolved */}
                {incident.outcome?.summary && (
                  <div style={{ background: "#ecfdf5", border: "1.5px solid #a7f3d0", padding: "1rem", borderRadius: "8px", marginTop: "1rem" }}>
                    <h4 style={{ color: "#065f46", margin: "0 0 0.5rem 0" }}>🎉 Official Institutional Resolution</h4>
                    <p style={{ margin: "0 0 0.5rem 0", color: "#047857" }}>{incident.outcome.summary}</p>
                    {incident.outcome.actionTaken && (
                      <p style={{ margin: 0, fontSize: "0.9rem", color: "#059669" }}>
                        <strong>Action Taken:</strong> {incident.outcome.actionTaken}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default TrackIncident;
