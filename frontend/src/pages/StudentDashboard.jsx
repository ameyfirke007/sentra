import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import API from "../services/api";
import "../App.css";
import "./Dashboard.css";

function StudentDashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchMyReports = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get("/incidents/my");
      setReports(res.data.incidents || []);
      setError("");
    } catch (err) {
      console.error("Error loading student dashboard incidents:", err);
      setError("Unable to load incident reports from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    API.get("/incidents/my")
      .then((res) => {
        if (!isMounted) return;
        setReports(res.data.incidents || []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Error loading student dashboard incidents:", err);
        setError("Unable to load incident reports from server.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute live dynamic stats
  const totalCount = reports.length;
  const pendingCount = reports.filter((r) => r.status === "Pending").length;
  const inReviewCount = reports.filter((r) => r.status === "In Review").length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "pending";
      case "In Review":
        return "review";
      case "Resolved":
        return "resolved";
      default:
        return "pending";
    }
  };

  return (
    <div className="app-layout">
      <Sidebar role="student" />

      <div className="main-area">
        <DashboardNavbar title="Student Dashboard" subtitle="Welcome to Sentra — Your Safety Matters" />

        <main className="page-content">
          {/* Stat Cards Row */}
          <div className="stat-cards-grid">
            <div className="stat-card">
              <div className="stat-icon-wrapper purple">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">Reports Submitted</span>
                <h3 className="stat-value">{totalCount}</h3>
              </div>
            </div>

            <div className="stat-card warning">
              <div className="stat-icon-wrapper yellow">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">Pending</span>
                <h3 className="stat-value">{pendingCount}</h3>
              </div>
            </div>

            <div className="stat-card info">
              <div className="stat-icon-wrapper blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">In Review</span>
                <h3 className="stat-value">{inReviewCount}</h3>
              </div>
            </div>

            <div className="stat-card success">
              <div className="stat-icon-wrapper green">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">Resolved</span>
                <h3 className="stat-value">{resolvedCount}</h3>
              </div>
            </div>
          </div>

          {/* Recent Reports Table */}
          <div className="dashboard-card shadow-sm">
            <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>My Incident Reports</h3>
              <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                <button
                  onClick={fetchMyReports}
                  className="link-action"
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#4f46e5" }}
                >
                  🔄 Refresh
                </button>
                <Link to="/report-incident" className="link-action" style={{ fontWeight: 600 }}>
                  + New Report
                </Link>
              </div>
            </div>

            {error && (
              <div className="auth-error-banner" style={{ margin: "1rem" }}>
                {error}
              </div>
            )}

            {loading ? (
              <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                Loading your reports...
              </div>
            ) : reports.length === 0 ? (
              <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                <p style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>You haven't submitted any incident reports yet.</p>
                <Link
                  to="/report-incident"
                  className="submit-btn"
                  style={{ display: "inline-block", padding: "0.6rem 1.5rem", textDecoration: "none" }}
                >
                  Submit an Incident
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="sentra-table">
                  <thead>
                    <tr>
                      <th>Reference ID</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Submitted On</th>
                      <th>Anonymity</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report._id || report.referenceId}>
                        <td className="fw-semibold" style={{ color: "#4f46e5" }}>
                          {report.referenceId}
                        </td>
                        <td>{report.title}</td>
                        <td>{report.category}</td>
                        <td>
                          <span className={`status-badge ${getStatusColor(report.status)}`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="text-muted">
                          {new Date(report.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td>
                          {report.isAnonymous ? (
                            <span style={{ fontSize: "0.85rem", color: "#64748b" }}>🔒 Anonymous</span>
                          ) : (
                            <span style={{ fontSize: "0.85rem", color: "#10b981" }}>Public</span>
                          )}
                        </td>
                        <td>
                          <button
                            onClick={() => setSelectedReport(report)}
                            style={{
                              padding: "0.3rem 0.8rem",
                              background: "#f1f5f9",
                              color: "#334155",
                              border: "1px solid #cbd5e1",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "0.85rem",
                            }}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Student Report Details Modal */}
          {selectedReport && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(15, 23, 42, 0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1100,
                padding: "1rem",
              }}
            >
              <div
                style={{
                  background: "#fff",
                  borderRadius: "12px",
                  maxWidth: "650px",
                  width: "100%",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  padding: "1.8rem",
                  boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0, color: "#1e293b" }}>Incident Details</h3>
                  <button
                    onClick={() => setSelectedReport(null)}
                    style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Reference Code</span>
                    <h4 style={{ margin: "0.2rem 0", color: "#4f46e5" }}>{selectedReport.referenceId}</h4>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Status</span>
                    <div>
                      <span className={`status-badge ${getStatusColor(selectedReport.status)}`}>
                        {selectedReport.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <strong>Title:</strong> <p style={{ margin: "0.2rem 0", color: "#334155" }}>{selectedReport.title}</p>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <strong>Category:</strong> <span style={{ color: "#334155" }}>{selectedReport.category}</span> | <strong>Location:</strong> <span style={{ color: "#334155" }}>{selectedReport.location}</span>
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <strong>Description:</strong>
                  <p style={{ background: "#f8fafc", padding: "0.8rem", borderRadius: "6px", margin: "0.4rem 0", color: "#334155", lineHeight: 1.5 }}>
                    {selectedReport.description}
                  </p>
                </div>

                {selectedReport.assignedTo && (
                  <div style={{ background: "#eef2ff", padding: "0.8rem", borderRadius: "6px", marginBottom: "1rem" }}>
                    <span style={{ color: "#4338ca", fontSize: "0.9rem" }}>
                      🛡️ <strong>Assigned Investigator:</strong> {selectedReport.assignedTo}
                    </span>
                  </div>
                )}

                {selectedReport.outcome?.summary && (
                  <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", padding: "1rem", borderRadius: "8px", marginBottom: "1rem" }}>
                    <h4 style={{ color: "#065f46", margin: "0 0 0.5rem 0" }}>🎉 Official Institutional Resolution</h4>
                    <p style={{ margin: 0, color: "#047857" }}>{selectedReport.outcome.summary}</p>
                    {selectedReport.outcome.actionTaken && (
                      <p style={{ margin: "0.4rem 0 0 0", fontSize: "0.9rem", color: "#059669" }}>
                        <strong>Action Taken:</strong> {selectedReport.outcome.actionTaken}
                      </p>
                    )}
                  </div>
                )}

                {selectedReport.attachments && selectedReport.attachments.length > 0 && (
                  <div style={{ marginBottom: "1rem", padding: "0.8rem", background: "#f8fafc", borderRadius: "6px" }}>
                    <strong>Attachments:</strong>
                    {selectedReport.attachments.map((att, idx) => (
                      <div key={idx} style={{ marginTop: "0.4rem" }}>
                        <a
                          href={`http://localhost:5000${att.path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#4f46e5", fontWeight: 500 }}
                        >
                          📎 {att.originalName || att.filename || "View Attachment"}
                        </a>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ textAlign: "right", marginTop: "1.5rem" }}>
                  <button
                    onClick={() => setSelectedReport(null)}
                    style={{
                      padding: "0.5rem 1.2rem",
                      background: "#4f46e5",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;
