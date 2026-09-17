import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import StatusDropdown from "../components/StatusDropdown";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "../App.css";
import "./Dashboard.css";

function StaffDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Sidebar hidden by default, toggled via hamburger menu
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    inProgress: 0,
    resolved: 0,
    reportsByDay: [],
    intakeVsCleared: { intake: 0, cleared: 0, inProgress: 0 },
    officers: [],
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  // Assign and Outcome states
  const [assignee, setAssignee] = useState("");
  const [assignIncidentId, setAssignIncidentId] = useState(null);

  const fetchStaffData = useCallback(async () => {
    try {
      setLoading(true);
      const [incidentsRes, statsRes] = await Promise.all([
        API.get(`/incidents/staff/all?status=${statusFilter}&search=${searchQuery}`),
        API.get("/incidents/staff/stats"),
      ]);

      setIncidents(incidentsRes.data.incidents || []);
      if (statsRes.data.stats) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error("Error loading staff dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchStaffData();
  }, [fetchStaffData]);

  // Handle status update (Requirement 36)
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      setActionLoading(true);
      await API.patch(`/incidents/admin/${id}/status`, {
        status: newStatus,
        comment: `Staff updated status to ${newStatus}`,
      });
      setActionMessage(`Incident status successfully updated to "${newStatus}".`);
      fetchStaffData();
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

  // Handle assign investigator (Requirement 36)
  const handleAssign = async (incidentId, officerName) => {
    if (!officerName) return;
    try {
      setActionLoading(true);
      await API.patch(`/incidents/admin/${incidentId}/assign`, {
        assignedTo: officerName,
      });
      setActionMessage(`Incident assigned to ${officerName} successfully.`);
      setAssignIncidentId(null);
      setAssignee("");
      fetchStaffData();
      if (selectedIncident && selectedIncident._id === incidentId) {
        setSelectedIncident((prev) => ({
          ...prev,
          assignedTo: officerName,
          status: "In Progress",
        }));
      }
    } catch (err) {
      console.error("Failed to assign:", err);
      alert("Failed to assign incident.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "pending";
      case "Under Review":
      case "In Review":
        return "review";
      case "In Progress":
        return "review";
      case "Resolved":
        return "resolved";
      default:
        return "pending";
    }
  };

  return (
    <div className={`app-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
      {/* ── 1. Staff Collapsible Sidebar (Hidden by default, slides in on hamburger click) ── */}
      <Sidebar
        role="staff"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ── Main Area ── */}
      <div className="main-area">
        <DashboardNavbar
          title="Staff Dashboard"
          subtitle="Campus Safety Operations & Incident Response Center"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />

        <main className="page-content">
          {actionMessage && (
            <div className="auth-success-banner" style={{ marginBottom: "1rem" }}>
              ✓ {actionMessage}
              <button
                onClick={() => setActionMessage("")}
                style={{ background: "none", border: "none", marginLeft: "auto", cursor: "pointer", fontWeight: "bold" }}
              >
                ✕
              </button>
            </div>
          )}

          {/* ── 2. Staff Statistics (Requirement 31) ── */}
          <div className="stat-cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            <div className="stat-card">
              <div className="stat-icon-wrapper purple">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">Total Incidents</span>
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
                <span className="stat-label">Under Review</span>
                <h3 className="stat-value">{stats.underReview}</h3>
              </div>
            </div>

            <div className="stat-card" style={{ borderLeft: "4px solid #f97316" }}>
              <div className="stat-icon-wrapper" style={{ background: "#ffedd5", color: "#ea580c" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">In Progress</span>
                <h3 className="stat-value">{stats.inProgress}</h3>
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

          {/* ── 3. Staff Graphs (Requirement 32) ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px", marginTop: "1.5rem" }}>
            {/* Graph 1: Reports by Day */}
            <div className="dashboard-card shadow-sm">
              <h4 style={{ margin: "0 0 12px 0", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>📊</span> Graph 1: Reports by Day (Last 7 Days)
              </h4>
              <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 1rem 0" }}>
                Incident submission trend across campus.
              </p>

              <div style={{ display: "flex", alignItems: "flex-end", gap: "12px", height: "140px", padding: "10px 0" }}>
                {stats.reportsByDay && stats.reportsByDay.length > 0 ? (
                  stats.reportsByDay.map((item, idx) => {
                    const maxVal = Math.max(...stats.reportsByDay.map((d) => d.count), 1);
                    const barHeight = Math.max(Math.round((item.count / maxVal) * 100), 12);
                    return (
                      <div key={idx} style={{ flex: 1, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
                        <span style={{ fontSize: "11px", fontWeight: "bold", color: item.count > 0 ? "#2563eb" : "#94a3b8", marginBottom: "4px" }}>
                          {item.count}
                        </span>
                        <div
                          style={{
                            width: "100%",
                            maxWidth: "28px",
                            height: `${barHeight}%`,
                            background: item.count > 0 ? "#3b82f6" : "#e2e8f0",
                            borderRadius: "4px 4px 0 0",
                            transition: "height 0.3s ease",
                          }}
                        />
                        <span style={{ fontSize: "11px", color: "#64748b", marginTop: "6px" }}>{item.day}</span>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ color: "#94a3b8", fontSize: "13px" }}>No activity recorded in the past 7 days.</p>
                )}
              </div>
            </div>

            {/* Graph 2: Intake vs Cleared / Resolved */}
            <div className="dashboard-card shadow-sm">
              <h4 style={{ margin: "0 0 12px 0", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>📈</span> Graph 2: Intake vs Cleared / Resolved
              </h4>
              <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 1rem 0" }}>
                Comparison of incoming reports against closed investigations.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "1rem" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                    <span>Total Campus Intake</span>
                    <strong>{stats.intakeVsCleared.intake} Cases</strong>
                  </div>
                  <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ width: "100%", height: "100%", background: "#6366f1" }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                    <span>Active In Progress / Review</span>
                    <strong style={{ color: "#ea580c" }}>{stats.intakeVsCleared.inProgress} Cases</strong>
                  </div>
                  <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: stats.intakeVsCleared.intake > 0 ? `${(stats.intakeVsCleared.inProgress / stats.intakeVsCleared.intake) * 100}%` : "0%",
                        height: "100%",
                        background: "#f97316",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                    <span>Resolved & Cleared</span>
                    <strong style={{ color: "#16a34a" }}>{stats.intakeVsCleared.cleared} Cases</strong>
                  </div>
                  <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: stats.intakeVsCleared.intake > 0 ? `${(stats.intakeVsCleared.cleared / stats.intakeVsCleared.intake) * 100}%` : "0%",
                        height: "100%",
                        background: "#22c55e",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── 4. Campus Safety Officers Section (Requirement 33) ── */}
          <div className="dashboard-card shadow-sm mt-4">
            <h4 style={{ margin: "0 0 8px 0", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🛡️</span> Campus Safety Officers & Duty Assignments
            </h4>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 1rem 0" }}>
              Active safety officers assigned to monitor and investigate collegiate incidents.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
              {stats.officers && stats.officers.length > 0 ? (
                stats.officers.map((officer) => (
                  <div
                    key={officer.id}
                    style={{
                      padding: "12px 14px",
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <strong style={{ display: "block", fontSize: "14px", color: "#1e293b" }}>{officer.name}</strong>
                      <span style={{ fontSize: "12px", color: "#64748b" }}>{officer.email}</span>
                    </div>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "600",
                        background: officer.activeCases > 0 ? "#e0e7ff" : "#f1f5f9",
                        color: officer.activeCases > 0 ? "#3730a3" : "#64748b",
                      }}
                    >
                      {officer.activeCases} active
                    </span>
                  </div>
                ))
              ) : (
                <p style={{ color: "#94a3b8", fontSize: "13px" }}>No officers recorded.</p>
              )}
            </div>
          </div>

          {/* ── 5. Staff Incident Center (Requirements 34, 35, 36) ── */}
          <div className="dashboard-card shadow-sm mt-4" id="incident-center">
            <div className="card-header-flex">
              <div>
                <h3 className="card-heading">Staff Incident Center</h3>
                <p className="card-subheading">Manage, preview, update status, and delegate safety officers.</p>
              </div>

              {/* Filters */}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <input
                  type="text"
                  placeholder="Search by Ref ID or Title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="sentra-input"
                  style={{ maxWidth: "260px" }}
                />
                <StatusDropdown
                  value={statusFilter}
                  onChange={(val) => setStatusFilter(val)}
                />
              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="spinner"></div>
                <p>Loading incidents...</p>
              </div>
            ) : incidents.length === 0 ? (
              <div className="empty-state">
                <p>No incidents match the selected filter.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Reference ID</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Reporter</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Assign To</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidents.map((inc) => {
                      const d = new Date(inc.createdAt);
                      return (
                        <tr key={inc._id}>
                          <td>
                            <span className="badge-ref">{inc.referenceId}</span>
                          </td>
                          <td><strong>{inc.category}</strong></td>
                          <td>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "2px 8px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                fontWeight: "600",
                                background:
                                  inc.priority === "Critical" || inc.priority === "High"
                                    ? "#fee2e2"
                                    : "#e0e7ff",
                                color:
                                  inc.priority === "Critical" || inc.priority === "High"
                                    ? "#dc2626"
                                    : "#3730a3",
                              }}
                            >
                              {inc.priority || "Medium"}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontSize: "13px", color: inc.isAnonymous ? "#ea580c" : "#1e293b", fontWeight: inc.isAnonymous ? "600" : "normal" }}>
                              {inc.isAnonymous ? "🔒 Anonymous" : inc.submittedBy || inc.reporterName}
                            </span>
                          </td>
                          <td>{d.toLocaleDateString()}</td>
                          <td>{d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                          <td>
                            <span className={`status-badge ${getStatusColor(inc.status)}`}>
                              {inc.status}
                            </span>
                          </td>
                          <td>
                            {assignIncidentId === inc._id ? (
                              <div style={{ display: "flex", gap: "4px" }}>
                                <input
                                  type="text"
                                  placeholder="Officer name"
                                  value={assignee}
                                  onChange={(e) => setAssignee(e.target.value)}
                                  style={{ padding: "4px 8px", fontSize: "12px", width: "110px", border: "1px solid #cbd5e1", borderRadius: "4px" }}
                                />
                                <button
                                  className="btn-primary"
                                  style={{ padding: "4px 8px", fontSize: "11px" }}
                                  onClick={() => handleAssign(inc._id, assignee)}
                                >
                                  OK
                                </button>
                                <button
                                  className="btn-secondary"
                                  style={{ padding: "4px 8px", fontSize: "11px" }}
                                  onClick={() => setAssignIncidentId(null)}
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <button
                                style={{
                                  background: "none",
                                  border: "1px dashed #cbd5e1",
                                  padding: "3px 8px",
                                  borderRadius: "4px",
                                  fontSize: "12px",
                                  cursor: "pointer",
                                  color: inc.assignedTo && inc.assignedTo !== "Unassigned" ? "#1e3a8a" : "#64748b",
                                }}
                                onClick={() => {
                                  setAssignIncidentId(inc._id);
                                  setAssignee(inc.assignedTo !== "Unassigned" ? inc.assignedTo : "");
                                }}
                              >
                                {inc.assignedTo && inc.assignedTo !== "Unassigned" ? `🛡️ ${inc.assignedTo}` : "+ Assign"}
                              </button>
                            )}
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "6px" }}>
                              {/* Preview Action (Requirement 35) */}
                              <button
                                className="btn-action"
                                onClick={() => setSelectedIncident(inc)}
                                title="Preview Incident"
                              >
                                Preview
                              </button>

                              {/* Update Status Dropdown (Requirement 36) */}
                              <select
                                value={inc.status}
                                onChange={(e) => handleUpdateStatus(inc._id, e.target.value)}
                                style={{
                                  padding: "3px 6px",
                                  fontSize: "12px",
                                  border: "1px solid #cbd5e1",
                                  borderRadius: "4px",
                                  background: "white",
                                }}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Under Review">Under Review</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── 6. Staff Incident Preview Modal (Requirement 35) ── */}
      {selectedIncident && (
        <div className="modal-overlay" onClick={() => setSelectedIncident(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "680px" }}>
            <div className="modal-header">
              <div>
                <span className="badge-ref">{selectedIncident.referenceId}</span>
                <h3 style={{ margin: "4px 0 0 0" }}>{selectedIncident.title}</h3>
              </div>
              <button className="close-btn" onClick={() => setSelectedIncident(null)}>✕</button>
            </div>

            <div className="modal-body">
              {/* Preview Information Grid */}
              <div className="detail-grid">
                <div>
                  <span className="detail-label">Reported By</span>
                  <strong>{selectedIncident.isAnonymous ? "Anonymous Reporter" : selectedIncident.reporterName}</strong>
                </div>
                <div>
                  <span className="detail-label">Username</span>
                  <span>{selectedIncident.isAnonymous ? "Restricted (Anonymous)" : selectedIncident.reporter?.username || "student"}</span>
                </div>
                <div>
                  <span className="detail-label">Category</span>
                  <strong>{selectedIncident.category}</strong>
                </div>
                <div>
                  <span className="detail-label">Priority Level</span>
                  <strong style={{ color: selectedIncident.priority === "Critical" ? "#dc2626" : "#2563eb" }}>
                    {selectedIncident.priority || "Medium"}
                  </strong>
                </div>
                <div>
                  <span className="detail-label">Incident Type</span>
                  <span>{selectedIncident.type || "Security"}</span>
                </div>
                <div>
                  <span className="detail-label">Location</span>
                  <strong>{selectedIncident.location}</strong>
                </div>
                <div>
                  <span className="detail-label">Date Reported</span>
                  <strong>{new Date(selectedIncident.createdAt).toLocaleDateString()}</strong>
                </div>
                <div>
                  <span className="detail-label">Time Reported</span>
                  <strong>{new Date(selectedIncident.createdAt).toLocaleTimeString()}</strong>
                </div>
                <div>
                  <span className="detail-label">Current Status</span>
                  <span className={`status-badge ${getStatusColor(selectedIncident.status)}`}>
                    {selectedIncident.status}
                  </span>
                </div>
                <div>
                  <span className="detail-label">Assigned Officer</span>
                  <strong>{selectedIncident.assignedTo || "Unassigned"}</strong>
                </div>
              </div>

              <div style={{ marginTop: "1.2rem" }}>
                <span className="detail-label">Incident Narrative / Details</span>
                <p style={{ margin: "4px 0 0 0", color: "#334155", background: "#f8fafc", padding: "12px", borderRadius: "6px", lineHeight: "1.6" }}>
                  {selectedIncident.description}
                </p>
              </div>

              {/* Uploaded Media/File */}
              {selectedIncident.attachments && selectedIncident.attachments.length > 0 && (
                <div style={{ marginTop: "1.2rem" }}>
                  <span className="detail-label">Uploaded Media / Evidence</span>
                  <div style={{ display: "flex", gap: "10px", marginTop: "6px", flexWrap: "wrap" }}>
                    {selectedIncident.attachments.map((att, i) => (
                      <a
                        key={i}
                        href={`http://localhost:5000${att.path}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "6px 12px",
                          background: "#eef2ff",
                          color: "#4338ca",
                          borderRadius: "6px",
                          textDecoration: "none",
                          fontSize: "13px",
                          fontWeight: "600",
                        }}
                      >
                        📎 {att.originalName || `Evidence ${i + 1}`}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Status Change from Modal */}
              <div style={{ marginTop: "1.5rem", background: "#f1f5f9", padding: "14px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                  Change Incident Status:
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  {["Pending", "Under Review", "In Progress", "Resolved"].map((st) => (
                    <button
                      key={st}
                      className={`btn-action ${selectedIncident.status === st ? "active" : ""}`}
                      onClick={() => handleUpdateStatus(selectedIncident._id, st)}
                      disabled={actionLoading}
                      style={{
                        background: selectedIncident.status === st ? "#2563eb" : "white",
                        color: selectedIncident.status === st ? "white" : "#1e293b",
                        fontSize: "12px",
                        padding: "4px 10px",
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedIncident(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffDashboard;
