import { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import API from "../services/api";
import "../App.css";
import "./Dashboard.css";

function AdminDashboard() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inReview: 0,
    resolved: 0,
    categories: {},
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  // Modal form states
  const [assigneeName, setAssigneeName] = useState("");
  const [outcomeSummary, setOutcomeSummary] = useState("");
  const [outcomeAction, setOutcomeAction] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [incidentsRes, statsRes] = await Promise.all([
        API.get(`/incidents/admin/all?status=${statusFilter}&search=${searchQuery}`),
        API.get("/incidents/admin/stats"),
      ]);

      setIncidents(incidentsRes.data.incidents || []);
      if (statsRes.data.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error("Error loading admin dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      API.get(`/incidents/admin/all?status=${statusFilter}&search=${searchQuery}`),
      API.get("/incidents/admin/stats"),
    ])
      .then(([incidentsRes, statsRes]) => {
        if (!isMounted) return;
        setIncidents(incidentsRes.data.incidents || []);
        if (statsRes.data.stats) {
          setStats(statsRes.data.stats);
        }
      })
      .catch((err) => {
        if (isMounted) console.error("Error loading admin dashboard data:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [statusFilter, searchQuery]);

  // Handle status update
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      await API.patch(`/incidents/admin/${id}/status`, {
        status: newStatus,
        comment: `Admin updated status to ${newStatus}`,
      });
      setActionMessage(`Incident status changed to ${newStatus}.`);
      fetchData();
      if (selectedIncident && selectedIncident._id === id) {
        setSelectedIncident((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Failed to update status.");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle assign investigator
  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedIncident || !assigneeName.trim()) return;

    try {
      setActionLoading(true);
      await API.patch(`/incidents/admin/${selectedIncident._id}/assign`, {
        assignedTo: assigneeName.trim(),
      });
      setActionMessage(`Assigned to ${assigneeName.trim()} successfully.`);
      setAssigneeName("");
      fetchData();
      setSelectedIncident((prev) => ({
        ...prev,
        assignedTo: assigneeName.trim(),
        status: "In Review",
      }));
    } catch (err) {
      console.error("Failed to assign:", err);
      alert("Failed to assign investigator.");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle resolve outcome
  const handleResolveOutcome = async (e) => {
    e.preventDefault();
    if (!selectedIncident || !outcomeSummary.trim()) return;

    try {
      setActionLoading(true);
      await API.post(`/incidents/admin/${selectedIncident._id}/outcome`, {
        summary: outcomeSummary.trim(),
        actionTaken: outcomeAction.trim(),
      });
      setActionMessage("Incident successfully resolved and outcome recorded.");
      setOutcomeSummary("");
      setOutcomeAction("");
      fetchData();
      setSelectedIncident((prev) => ({
        ...prev,
        status: "Resolved",
        outcome: {
          summary: outcomeSummary.trim(),
          actionTaken: outcomeAction.trim(),
        },
      }));
    } catch (err) {
      console.error("Failed to resolve outcome:", err);
      alert("Failed to record outcome.");
    } finally {
      setActionLoading(false);
    }
  };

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
      <Sidebar role="admin" />

      <div className="main-area">
        <DashboardNavbar
          title="Admin Dashboard"
          subtitle="Monitor and manage all incident reports across campus"
        />

        <main className="page-content">
          <div className="admin-grid-layout">
            {/* Left Side: Stats & Reports */}
            <div className="admin-left-col">
              {/* Stat Cards Row */}
              <div className="stat-cards-grid">
                <div className="stat-card">
                  <div className="stat-icon-wrapper purple">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <div className="stat-info">
                    <span className="stat-label">Total Reports</span>
                    <h3 className="stat-value">{stats.total}</h3>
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
                    <h3 className="stat-value">{stats.pending}</h3>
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
                    <h3 className="stat-value">{stats.inReview}</h3>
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
                    <h3 className="stat-value">{stats.resolved}</h3>
                  </div>
                </div>
              </div>

              {/* Action Banner */}
              {actionMessage && (
                <div
                  className="auth-success-banner"
                  style={{ marginTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span>{actionMessage}</span>
                  <button
                    onClick={() => setActionMessage("")}
                    style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Reports Management Table */}
              <div className="dashboard-card shadow-sm mt-4">
                <div
                  className="card-header"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}
                >
                  <h3>Campus Incident Feed</h3>

                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input
                      type="text"
                      placeholder="Search ref ID or title..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{
                        padding: "0.4rem 0.8rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.9rem",
                      }}
                    />

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      style={{
                        padding: "0.4rem 0.8rem",
                        border: "1px solid #cbd5e1",
                        borderRadius: "6px",
                        fontSize: "0.9rem",
                      }}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <button
                      onClick={fetchData}
                      style={{
                        padding: "0.4rem 0.8rem",
                        background: "#4f46e5",
                        color: "#fff",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  {loading ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      Loading campus incident reports...
                    </div>
                  ) : incidents.length === 0 ? (
                    <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
                      No reports found matching your criteria.
                    </div>
                  ) : (
                    <table className="sentra-table">
                      <thead>
                        <tr>
                          <th>Reference ID</th>
                          <th>Category</th>
                          <th>Status</th>
                          <th>Submitted By</th>
                          <th>Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {incidents.map((incident) => (
                          <tr key={incident._id || incident.referenceId}>
                            <td className="fw-semibold" style={{ color: "#4f46e5" }}>
                              {incident.referenceId}
                            </td>
                            <td>{incident.category}</td>
                            <td>
                              <span className={`status-badge ${getStatusColor(incident.status)}`}>
                                {incident.status}
                              </span>
                            </td>
                            <td>
                              {incident.isAnonymous ? (
                                <span style={{ color: "#64748b" }}>🔒 Anonymous</span>
                              ) : (
                                <span>{incident.reporterName || incident.submittedBy || "Student"}</span>
                              )}
                            </td>
                            <td className="text-muted">
                              {new Date(incident.createdAt).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                              })}
                            </td>
                            <td>
                              <button
                                onClick={() => setSelectedIncident(incident)}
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
                                View & Triage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side: Category Breakdown & Incident Details */}
            <div className="admin-right-col">
              {/* Category Breakdown Card */}
              <div className="dashboard-card chart-card">
                <h3>Reports by Category</h3>

                <div className="pie-chart-container">
                  <div className="pie-chart-graphic">
                    <svg viewBox="0 0 100 100" className="pie-svg">
                      <path d="M 50 50 L 50 0 A 50 50 0 0 1 97.5 34.5 Z" fill="#ef4444" />
                      <path d="M 50 50 L 97.5 34.5 A 50 50 0 0 1 65.4 97.5 Z" fill="#3b82f6" />
                      <path d="M 50 50 L 65.4 97.5 A 50 50 0 0 1 14.6 85.4 Z" fill="#10b981" />
                      <path d="M 50 50 L 14.6 85.4 A 50 50 0 0 1 50 0 Z" fill="#8b5cf6" />
                    </svg>
                  </div>

                  <ul className="chart-legend">
                    <li>
                      <span className="legend-dot red"></span> Bullying: {stats.categories?.Bullying || 0}
                    </li>
                    <li>
                      <span className="legend-dot blue"></span> Harassment: {stats.categories?.Harassment || 0}
                    </li>
                    <li>
                      <span className="legend-dot green"></span> Safety: {stats.categories?.Safety || 0}
                    </li>
                    <li>
                      <span className="legend-dot purple"></span> Others:{" "}
                      {(stats.categories?.Others || 0) + (stats.categories?.Theft || 0)}
                    </li>
                  </ul>
                </div>
              </div>

              {/* Selected Incident Drawer / Triage Card */}
              {selectedIncident && (
                <div className="dashboard-card shadow-sm mt-4" style={{ borderLeft: "4px solid #4f46e5" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ margin: 0 }}>Incident Details</h3>
                    <button
                      onClick={() => setSelectedIncident(null)}
                      style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.2rem" }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
                    <p><strong>Ref ID:</strong> {selectedIncident.referenceId}</p>
                    <p><strong>Title:</strong> {selectedIncident.title}</p>
                    <p><strong>Category:</strong> {selectedIncident.category}</p>
                    <p><strong>Location:</strong> {selectedIncident.location}</p>
                    <p><strong>Description:</strong> {selectedIncident.description}</p>
                    <p>
                      <strong>Current Status:</strong>{" "}
                      <span className={`status-badge ${getStatusColor(selectedIncident.status)}`}>
                        {selectedIncident.status}
                      </span>
                    </p>
                    <p><strong>Assigned To:</strong> {selectedIncident.assignedTo || "Unassigned"}</p>

                    {selectedIncident.attachments && selectedIncident.attachments.length > 0 && (
                      <div style={{ marginTop: "0.8rem", padding: "0.8rem", background: "#f8fafc", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                        <strong>Attachment:</strong>
                        {selectedIncident.attachments.map((att, index) => (
                          <div key={index} style={{ marginTop: "0.4rem" }}>
                            <a
                              href={`http://localhost:5000${att.path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#4f46e5", fontWeight: 500, wordBreak: "break-all" }}
                            >
                              📎 {att.originalName || att.filename || "View Attachment"}
                            </a>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedIncident.outcome?.summary && (
                      <div style={{ background: "#f0fdf4", padding: "0.8rem", borderRadius: "6px", marginTop: "0.8rem" }}>
                        <p style={{ margin: 0, color: "#166534" }}><strong>Outcome:</strong> {selectedIncident.outcome.summary}</p>
                        {selectedIncident.outcome.actionTaken && (
                          <p style={{ margin: 0, color: "#166534", marginTop: "0.4rem" }}>
                            <strong>Action:</strong> {selectedIncident.outcome.actionTaken}
                          </p>
                        )}
                      </div>
                    )}

                    <hr style={{ margin: "1rem 0", border: "none", borderTop: "1px solid #e2e8f0" }} />

                    {/* Quick Status Change */}
                    <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Update Status:</p>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
                      <button
                        onClick={() => handleUpdateStatus(selectedIncident._id, "Pending")}
                        disabled={actionLoading}
                        style={{ padding: "0.3rem 0.6rem", background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: "4px", cursor: "pointer" }}
                      >
                        Pending
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(selectedIncident._id, "In Review")}
                        disabled={actionLoading}
                        style={{ padding: "0.3rem 0.6rem", background: "#e0e7ff", border: "1px solid #4f46e5", borderRadius: "4px", cursor: "pointer" }}
                      >
                        In Review
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(selectedIncident._id, "Resolved")}
                        disabled={actionLoading}
                        style={{ padding: "0.3rem 0.6rem", background: "#d1fae5", border: "1px solid #10b981", borderRadius: "4px", cursor: "pointer" }}
                      >
                        Resolved
                      </button>
                    </div>

                    {/* Assign Investigator Form */}
                    <form onSubmit={handleAssign} style={{ marginBottom: "1rem" }}>
                      <p style={{ fontWeight: 600, marginBottom: "0.3rem" }}>Assign Investigator / Team:</p>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                          type="text"
                          placeholder="e.g. Campus Security"
                          value={assigneeName}
                          onChange={(e) => setAssigneeName(e.target.value)}
                          style={{ flex: 1, padding: "0.4rem", border: "1px solid #cbd5e1", borderRadius: "4px" }}
                        />
                        <button
                          type="submit"
                          disabled={actionLoading || !assigneeName.trim()}
                          style={{ padding: "0.4rem 0.8rem", background: "#4f46e5", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                        >
                          Assign
                        </button>
                      </div>
                    </form>

                    {/* Resolve with Outcome Form */}
                    <form onSubmit={handleResolveOutcome}>
                      <p style={{ fontWeight: 600, marginBottom: "0.3rem" }}>Record Final Outcome & Resolve:</p>
                      <textarea
                        rows="2"
                        placeholder="Resolution summary (e.g. Disciplinary action taken)..."
                        value={outcomeSummary}
                        onChange={(e) => setOutcomeSummary(e.target.value)}
                        style={{ width: "100%", padding: "0.4rem", border: "1px solid #cbd5e1", borderRadius: "4px", marginBottom: "0.5rem" }}
                      />
                      <input
                        type="text"
                        placeholder="Action taken (optional)..."
                        value={outcomeAction}
                        onChange={(e) => setOutcomeAction(e.target.value)}
                        style={{ width: "100%", padding: "0.4rem", border: "1px solid #cbd5e1", borderRadius: "4px", marginBottom: "0.5rem" }}
                      />
                      <button
                        type="submit"
                        disabled={actionLoading || !outcomeSummary.trim()}
                        style={{ width: "100%", padding: "0.5rem", background: "#059669", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: 600 }}
                      >
                        Record Outcome & Close
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
