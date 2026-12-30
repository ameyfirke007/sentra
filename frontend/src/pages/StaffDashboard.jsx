import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import StatusDropdown from "../components/StatusDropdown";
import EvidenceUpload from "../components/EvidenceUpload";
import AwarenessSection from "../components/AwarenessSection";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import API, { API_ORIGIN } from "../services/api";
import "../App.css";
import "./Dashboard.css";

function StaffDashboard() {
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  // Sidebar hidden by default, toggled via hamburger menu
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    reportsByDay: [],
    intakeVsCleared: { intake: 0, cleared: 0, inProgress: 0 },
    categories: {},
    officers: [],
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");


  // Navigation tab state: "dashboard" | "report" | "awareness"
  const [activeTab, setActiveTab] = useState("dashboard");

  // Embedded Report Incident Form state (exact match to student incident page)
  const [reportFormData, setReportFormData] = useState({
    category: "",
    priority: "Medium",
    location: "",
    incidentDate: new Date().toISOString().split("T")[0],
    type: "Security",
    title: "",
    description: "",
    isAnonymous: false,
  });
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportSubmitError, setReportSubmitError] = useState("");
  const [reportSubmitSuccess, setReportSubmitSuccess] = useState(null);

  const handleReportInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setReportFormData({
      ...reportFormData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setReportSubmitError("");
    setReportSubmitSuccess(null);

    if (!reportFormData.category || !reportFormData.location || !reportFormData.description) {
      setReportSubmitError("Please fill in Category, Location, and Description.");
      return;
    }

    setSubmittingReport(true);

    try {
      const data = new FormData();
      data.append("category", reportFormData.category);
      data.append("priority", reportFormData.priority);
      data.append("location", reportFormData.location.trim());
      data.append("incidentDate", reportFormData.incidentDate);
      data.append("type", reportFormData.type);
      data.append(
        "title",
        reportFormData.title.trim() || `${reportFormData.category} Incident at ${reportFormData.location.trim()}`
      );
      data.append("description", reportFormData.description.trim());
      data.append("isAnonymous", reportFormData.isAnonymous);

      if (evidenceFiles && evidenceFiles.length > 0) {
        const cleanList = evidenceFiles.map((f) => ({
          url: f.url,
          filename: f.filename || f.public_id || f.name,
          original_name: f.original_name || f.name || "Evidence File",
          size: f.size || 0,
          mime_type: f.mime_type || f.type || "image/jpeg",
        }));
        data.append("evidenceList", JSON.stringify(cleanList));
      }

      const res = await API.post("/incidents", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSubmittingReport(false);
      setReportSubmitSuccess({
        referenceId: res.data.referenceId,
        title: reportFormData.title || `${reportFormData.category} Incident`,
      });
      showSuccess("Incident reported successfully!");

      // Refresh staff incidents & stats
      fetchStaffData();

      // Reset form
      setEvidenceFiles([]);
      setReportFormData({
        category: "",
        priority: "Medium",
        location: "",
        incidentDate: new Date().toISOString().split("T")[0],
        type: "Security",
        title: "",
        description: "",
        isAnonymous: false,
      });
    } catch (err) {
      setSubmittingReport(false);
      console.error("Submission error:", err);
      const msg = err.response?.data?.message || "Failed to submit incident report. Please try again.";
      setReportSubmitError(msg);
    }
  };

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
      showSuccess("Incident status updated successfully!");
      fetchStaffData();
      if (selectedIncident && selectedIncident._id === id) {
        setSelectedIncident((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      showError(err.response?.data?.message || "Failed to update status.");
    } finally {
      setActionLoading(false);
    }
  };

  // Only admin or the specifically assigned staff member can change an incident's status
  const isAssignedToMe = (inc) => {
    if (!user || !inc) return false;
    if (user.role === "admin") return true;

    const assignedId =
      typeof inc.assignedAdmin === "object"
        ? inc.assignedAdmin?._id || inc.assignedAdmin?.id
        : inc.assignedAdmin;
    const myId = user.id || user._id;
    if (assignedId && myId && String(assignedId) === String(myId)) {
      return true;
    }

    const assignedStr = (inc.assignedTo || "").trim().toLowerCase();
    if (!assignedStr || assignedStr === "not assigned" || assignedStr === "unassigned") {
      return false;
    }

    const myName = (user.name || "").trim().toLowerCase();
    const myUsername = (user.username || "").trim().toLowerCase();
    return (
      (myName && assignedStr === myName) ||
      (myUsername && assignedStr === myUsername)
    );
  };



  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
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

  const getStatusColor = (status) => {
    const norm = normalizeStatus(status);
    switch (norm) {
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
    <div className={`app-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
      {/* ── 1. Staff Collapsible Sidebar (Hidden by default, slides in on hamburger click) ── */}
      <Sidebar
        role="staff"
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setReportSubmitSuccess(null);
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ── Main Area ── */}
      <div className="main-area">
        <DashboardNavbar
          title={
            activeTab === "report"
              ? "Report an Incident"
              : activeTab === "awareness"
              ? "Awareness Hub"
              : activeTab === "incidents"
              ? "Incident Center"
              : "Staff Dashboard"
          }
          subtitle={
            activeTab === "report"
              ? "Submit confidential incident details to campus authorities"
              : activeTab === "awareness"
              ? "Campus safety guidelines, protocols, and helplines"
              : activeTab === "incidents"
              ? "Manage, preview, update status, and delegate safety officers"
              : "Campus Safety Operations & Incident Response Center"
          }
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />

        <main className="page-content">

          {/* ══════════════════════════════════════════════════════════════════
              VIEW 1: STAFF DASHBOARD OVERVIEW
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "dashboard" && (
            <>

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
                <span className="stat-label">In Review</span>
                <h3 className="stat-value">{stats.inReview || (stats.underReview || 0) + (stats.inProgress || 0)}</h3>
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
          <div className="dashboard-graphs-grid">
            {/* Graph 2: Intake vs Cleared / Resolved */}
            <div className="dashboard-card shadow-sm">
              <h4 style={{ margin: "0 0 12px 0", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>📈</span> Intake vs Cleared / Resolved
              </h4>
              <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 1rem 0" }}>
                Comparison of incoming reports against closed investigations.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "auto", marginBottom: "auto", padding: "8px 0" }}>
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

            {/* Reports by Category (Equal height and matching styling) */}
            <div className="dashboard-card shadow-sm chart-card">
              <h4 style={{ margin: "0 0 12px 0", color: "#1e293b", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>📊</span> Reports by Category
              </h4>
              <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 1rem 0" }}>
                Breakdown of campus incidents by classification.
              </p>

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
          </div>

            </>
          )}

          {/* ── 5. Staff Incident Center (Shown in Full Dashboard AND Incidents Tab) ── */}
          {(activeTab === "dashboard" || activeTab === "incidents") && (
            <div className="dashboard-card shadow-sm mt-4" id="incident-center" style={{ width: "100%" }}>
              <div className="card-header-flex">
                <div>
                  <h3 className="card-heading">Staff Incident Center</h3>
                  <p className="card-subheading">Manage, preview, update status, and track officer assignments.</p>
                </div>

                {/* Filters */}
                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Search by Ref ID or Title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="sentra-input"
                    style={{ width: "240px", flexShrink: 0, margin: 0 }}
                  />
                  <StatusDropdown
                    value={statusFilter}
                    onChange={(val) => setStatusFilter(val)}
                  />
                  {activeTab === "incidents" && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setActiveTab("dashboard");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      style={{ padding: "6px 12px", fontSize: "12px", marginLeft: "auto" }}
                    >
                      ← Back to Dashboard
                    </button>
                  )}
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
                      <th>Assigned Officer</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === "dashboard" ? incidents.slice(0, 5) : incidents).map((inc) => {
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
                              {normalizeStatus(inc.status)}
                            </span>
                          </td>
                          <td>
                            {inc.assignedTo &&
                            inc.assignedTo !== "Not Assigned" &&
                            inc.assignedTo !== "Unassigned" ? (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  background: "#eff6ff",
                                  color: "#1d4ed8",
                                  border: "1px solid #bfdbfe",
                                }}
                              >
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  style={{ flexShrink: 0 }}
                                >
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
                                </svg>
                                {inc.assignedTo}
                              </span>
                            ) : (
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  fontWeight: "500",
                                  background: "#f1f5f9",
                                  color: "#64748b",
                                  border: "1px solid #e2e8f0",
                                }}
                              >
                                Not Assigned
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="incident-actions-cell">
                              {/* Preview Action (Requirement 35) */}
                              <button
                                className="btn-action"
                                onClick={() => setSelectedIncident(inc)}
                                title="Preview Incident"
                              >
                                Preview
                              </button>

                              {/* Update Status Dropdown — only enabled for assigned staff / admin */}
                              {isAssignedToMe(inc) ? (
                                <StatusDropdown
                                  value={normalizeStatus(inc.status)}
                                  options={["Pending", "In Review", "Resolved"]}
                                  onChange={(newStatus) => handleUpdateStatus(inc._id, newStatus)}
                                  className="table-action-status"
                                />
                              ) : (
                                <span
                                  title={
                                    inc.assignedTo &&
                                    inc.assignedTo !== "Not Assigned" &&
                                    inc.assignedTo !== "Unassigned"
                                      ? `Only ${inc.assignedTo} can change status`
                                      : "Only the assigned staff member can change status"
                                  }
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    height: "36px",
                                    padding: "0 12px",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                    color: "#64748b",
                                    background: "#f1f5f9",
                                    border: "1px solid #cbd5e1",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  🔒 View Only
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "dashboard" && incidents.length > 5 && (
              <div
                style={{
                  padding: "1rem 1.5rem",
                  borderTop: "1px solid #f1f5f9",
                  background: "#f8fafc",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("incidents");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  style={{
                    padding: "8px 24px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "#4f46e5",
                    background: "#fff",
                    border: "1px solid #c7d2fe",
                    borderRadius: "6px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#eef2ff";
                    e.currentTarget.style.borderColor = "#818cf8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#fff";
                    e.currentTarget.style.borderColor = "#c7d2fe";
                  }}
                >
                  <span>View More</span>
                  <span style={{ fontSize: "14px" }}>→</span>
                </button>
              </div>
            )}
          </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════
              VIEW 2: REPORT INCIDENT (Exact same as student incident page)
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "report" && (
            <div className="recent-reports-card" style={{ maxWidth: "800px", margin: "0 auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <div>
                  <h3 style={{ margin: "0 0 4px 0", fontSize: "20px", color: "#0f172a" }}>Report an Incident</h3>
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                    Submit confidential details directly to campus safety and response authorities.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setActiveTab("dashboard")}
                  style={{ padding: "6px 12px", fontSize: "12px" }}
                >
                  ← Back to Dashboard
                </button>
              </div>

              {reportSubmitSuccess ? (
                <div style={{ padding: "32px 24px", textAlign: "center", background: "#f0fdf4", borderRadius: "10px", border: "1px solid #bbf7d0" }}>
                  <div style={{ fontSize: "40px", marginBottom: "10px" }}>✓</div>
                  <h4 style={{ margin: "0 0 8px 0", color: "#166534", fontSize: "18px" }}>Incident Submitted Successfully</h4>
                  <p style={{ color: "#15803d", fontSize: "14px", marginBottom: "16px" }}>
                    Your incident report has been securely registered in the campus database.
                  </p>
                  <div style={{ background: "white", padding: "12px 20px", borderRadius: "8px", display: "inline-block", border: "1.5px solid #86efac", marginBottom: "20px" }}>
                    <span style={{ fontSize: "12px", color: "#64748b", display: "block" }}>Your Unique Reference ID</span>
                    <strong style={{ fontSize: "20px", color: "#166534", letterSpacing: "1px" }}>{reportSubmitSuccess.referenceId}</strong>
                  </div>
                  <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => setActiveTab("incidents")}
                      style={{ padding: "8px 18px", fontSize: "13px" }}
                    >
                      View in Incident Records
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setReportSubmitSuccess(null)}
                      style={{ padding: "8px 18px", fontSize: "13px" }}
                    >
                      Submit Another Report
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} noValidate>
                  {reportSubmitError && (
                    <div className="auth-error-banner" style={{ marginBottom: "16px" }}>
                      ⚠️ {reportSubmitError}
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "14px" }}>
                    <div className="form-group">
                      <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                        🏷️ Incident Category *
                      </label>
                      <select
                        name="category"
                        value={reportFormData.category}
                        onChange={handleReportInputChange}
                        required
                        disabled={submittingReport}
                        className="sentra-select"
                        style={{ width: "100%" }}
                      >
                        <option value="">Select Category</option>
                        <option value="Bullying">🚫 Bullying</option>
                        <option value="Harassment">⚠️ Harassment</option>
                        <option value="Safety">🚨 Safety Hazard</option>
                        <option value="Theft">📦 Theft / Property Damage</option>
                        <option value="Cyberbullying">💻 Cyberbullying</option>
                        <option value="Academic Misconduct">📚 Academic Misconduct</option>
                        <option value="Others">❓ Others</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                        ⚡ Priority Level *
                      </label>
                      <select
                        name="priority"
                        value={reportFormData.priority}
                        onChange={handleReportInputChange}
                        disabled={submittingReport}
                        className="sentra-select"
                        style={{ width: "100%" }}
                      >
                        <option value="Low">🟢 Low</option>
                        <option value="Medium">🟡 Medium</option>
                        <option value="High">🟠 High</option>
                        <option value="Critical">🔴 Critical</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "14px" }}>
                    <div className="form-group">
                      <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                        🛡️ Incident Type *
                      </label>
                      <select
                        name="type"
                        value={reportFormData.type}
                        onChange={handleReportInputChange}
                        disabled={submittingReport}
                        className="sentra-select"
                        style={{ width: "100%" }}
                      >
                        <option value="Security">🛡️ Security</option>
                        <option value="Academic">🎓 Academic</option>
                        <option value="Infrastructure">🏢 Infrastructure</option>
                        <option value="Behavioral">⚠️ Behavioral</option>
                        <option value="Harassment">🚫 Harassment</option>
                        <option value="Other">📦 Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                        📅 Date of Incident *
                      </label>
                      <input
                        type="date"
                        name="incidentDate"
                        value={reportFormData.incidentDate}
                        onChange={handleReportInputChange}
                        disabled={submittingReport}
                        className="sentra-input"
                        style={{ width: "100%" }}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: "14px" }}>
                    <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                      📍 Location of Occurrence *
                    </label>
                    <input
                      type="text"
                      name="location"
                      placeholder="e.g. Science Block 2nd Floor, Central Library, Cafeteria"
                      value={reportFormData.location}
                      onChange={handleReportInputChange}
                      required
                      disabled={submittingReport}
                      className="sentra-input"
                      style={{ width: "100%" }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: "14px" }}>
                    <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                      📌 Incident Title (Optional)
                    </label>
                    <input
                      type="text"
                      name="title"
                      placeholder="Brief summary headline"
                      value={reportFormData.title}
                      onChange={handleReportInputChange}
                      disabled={submittingReport}
                      className="sentra-input"
                      style={{ width: "100%" }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: "14px" }}>
                    <label style={{ fontSize: "13px", fontWeight: 600, color: "#334155", display: "block", marginBottom: "6px" }}>
                      📝 Incident Description *
                    </label>
                    <textarea
                      name="description"
                      rows="4"
                      placeholder="Provide detailed description of what took place..."
                      value={reportFormData.description}
                      onChange={handleReportInputChange}
                      required
                      disabled={submittingReport}
                      className="sentra-input"
                      style={{ width: "100%", resize: "vertical" }}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                    <input
                      type="checkbox"
                      id="staffAnonCheckbox"
                      name="isAnonymous"
                      checked={reportFormData.isAnonymous}
                      onChange={handleReportInputChange}
                      disabled={submittingReport}
                    />
                    <label htmlFor="staffAnonCheckbox" style={{ fontSize: "13px", color: "#334155", cursor: "pointer", fontWeight: 500 }}>
                      🔒 Submit Anonymously (Identity stripped from officer & public views)
                    </label>
                  </div>

                  {/* Media / Evidence Upload */}
                  <EvidenceUpload
                    files={evidenceFiles}
                    setFiles={setEvidenceFiles}
                    disabled={submittingReport}
                  />

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={submittingReport}
                    style={{ width: "100%", padding: "12px", fontSize: "15px", borderRadius: "8px", fontWeight: 600 }}
                  >
                    {submittingReport ? "⏳ Submitting Incident Report..." : "🚀 Submit Incident Report"}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════
              VIEW 3: AWARENESS HUB (Exact same as student awareness hub)
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "awareness" && (
            <AwarenessSection
              canEdit={false}
              onBack={() => setActiveTab("dashboard")}
            />
          )}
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
                  <strong>
                    {selectedIncident.assignedTo &&
                    selectedIncident.assignedTo !== "Unassigned" &&
                    selectedIncident.assignedTo !== "Not Assigned"
                      ? selectedIncident.assignedTo
                      : "Not Assigned"}
                  </strong>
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
                    {selectedIncident.attachments.map((att, i) => {
                      const fileUrl = att.path?.startsWith("http")
                        ? att.path
                        : (att.path ? `${API_ORIGIN}${att.path}` : "#");
                      const isImg =
                        att.mimeType?.startsWith("image/") ||
                        [".png", ".jpg", ".jpeg", ".webp"].some((ext) =>
                          (att.originalName || att.filename || "").toLowerCase().endsWith(ext)
                        );
                      return (
                        <a
                          key={i}
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "6px 12px",
                            background: "#eef2ff",
                            color: "#4338ca",
                            borderRadius: "6px",
                            textDecoration: "none",
                            fontSize: "13px",
                            fontWeight: 600,
                            border: "1px solid #c7d2fe",
                          }}
                        >
                          {isImg ? (
                            <img
                              src={fileUrl}
                              alt={att.originalName || "Evidence"}
                              style={{ width: "20px", height: "20px", objectFit: "cover", borderRadius: "4px" }}
                            />
                          ) : (
                            <span>📎</span>
                          )}
                          <span>{att.originalName || `Evidence ${i + 1}`}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Status Change from Modal — only for assigned staff / admin */}
              {isAssignedToMe(selectedIncident) ? (
                <div style={{ marginTop: "1.5rem", background: "#f1f5f9", padding: "14px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                    Change Incident Status:
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {["Pending", "In Review", "Resolved"].map((st) => (
                      <button
                        key={st}
                        className={`btn-action ${normalizeStatus(selectedIncident.status) === st ? "active" : ""}`}
                        onClick={() => handleUpdateStatus(selectedIncident._id, st)}
                        disabled={actionLoading}
                        style={{
                          background: normalizeStatus(selectedIncident.status) === st ? "#2563eb" : "white",
                          color: normalizeStatus(selectedIncident.status) === st ? "white" : "#1e293b",
                          fontSize: "12px",
                          padding: "4px 10px",
                        }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: "1.5rem",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    padding: "12px 14px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    color: "#475569",
                  }}
                >
                  🔒{" "}
                  {selectedIncident.assignedTo &&
                  selectedIncident.assignedTo !== "Not Assigned" &&
                  selectedIncident.assignedTo !== "Unassigned" ? (
                    <>
                      Only <strong>{selectedIncident.assignedTo}</strong> can change the status of this incident.
                    </>
                  ) : (
                    "This incident is not assigned to you. Only the assigned staff member can change its status."
                  )}
                </div>
              )}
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
