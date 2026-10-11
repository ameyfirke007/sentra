import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import API from "../services/api";
import "./ReportIncident.css";

function TrackIncident() {
  const [refId, setRefId] = useState("");
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!refId.trim()) {
      setError("Please enter a valid Reference ID (e.g., SNT-2026-10248).");
      return;
    }

    setLoading(true);
    setError("");
    setIncident(null);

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

  const normalizeStatus = (status) => {
    if (status === "In Review" || status === "Under Review" || status === "In Progress") {
      return "In Review";
    }
    if (status === "Resolved" || status === "Dismissed") {
      return "Resolved";
    }
    return "Pending";
  };

  const getStatusStep = (status) => {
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

  const cleanStatus = incident ? normalizeStatus(incident.status) : "Pending";
  const step = incident ? getStatusStep(cleanStatus) : 0;

  return (
    <div className="home-page">
      <Header />

      <main className="report-incident-container">
        <div className="report-card" style={{ maxWidth: "840px" }}>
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
              {/* Progress Timeline Stepper (Requirement 27) */}
              <div style={{ margin: "1.5rem 0 2rem", background: "#f8fafc", padding: "1.5rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <h4 style={{ marginBottom: "1.2rem", color: "#1e293b" }}>Status Timeline</h4>
                <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                  {["Pending", "In Review", "Resolved"].map((stepName, idx) => {
                    const isPassed = step >= idx + 1;
                    return (
                      <div key={stepName} style={{ flex: 1, position: "relative", textAlign: "center" }}>
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            background: isPassed ? (stepName === "Resolved" ? "#10b981" : "#2563eb") : "#cbd5e1",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 0.5rem",
                            fontWeight: "bold",
                            fontSize: "14px",
                          }}
                        >
                          {isPassed ? "✓" : idx + 1}
                        </div>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: isPassed ? "#1e293b" : "#94a3b8" }}>
                          {stepName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Incident Details Card (Requirement 27) */}
              <div style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.5rem", background: "white" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0, color: "#1e293b" }}>{incident.title}</h3>
                  <span
                    className={`status-badge ${
                      cleanStatus === "Resolved"
                        ? "resolved"
                        : cleanStatus === "In Review"
                        ? "review"
                        : "pending"
                    }`}
                  >
                    {cleanStatus}
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "1.2rem" }}>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Reference ID</span>
                    <strong style={{ color: "#2563eb", fontSize: "1.1rem" }}>{incident.referenceId}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Category</span>
                    <strong>{incident.category}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Priority</span>
                    <strong style={{ color: incident.priority === "Critical" || incident.priority === "High" ? "#dc2626" : "#2563eb" }}>
                      {incident.priority || "Medium"}
                    </strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Type</span>
                    <strong>{incident.type || "Security"}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Location</span>
                    <strong>{incident.location}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block" }}>Date Reported</span>
                    <strong>{new Date(incident.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</strong>
                  </div>
                </div>

                {/* Incident Description Details */}
                {incident.description && (
                  <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", marginBottom: "1rem", border: "1px solid #f1f5f9" }}>
                    <span style={{ fontSize: "0.8rem", color: "#64748b", display: "block", marginBottom: "4px" }}>Incident Narrative</span>
                    <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155", lineHeight: "1.6" }}>{incident.description}</p>
                  </div>
                )}

                {incident.assignedTo && incident.assignedTo !== "Unassigned" && incident.assignedTo !== "Not Assigned" && (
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
