import { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import StatusDropdown from "../components/StatusDropdown";
import EvidenceUpload from "../components/EvidenceUpload";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import API, { API_ORIGIN } from "../services/api";
import "../App.css";
import "./Dashboard.css";

function StudentDashboard() {
  const { user, updateProfile, logout } = useAuth();
  const { showSuccess, showError } = useToast();

  // Sidebar hidden by default on page load (Requirement: hidden by default, slide in on hamburger click)
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Navigation tab state: "dashboard" | "report" | "reports" | "awareness"
  const [activeTab, setActiveTab] = useState("dashboard");

  // Filter for Recent Reports overview card
  const [recentStatusFilter, setRecentStatusFilter] = useState("All");

  // Profile Slide-over Bar / Drawer state
  const [profileBarOpen, setProfileBarOpen] = useState(false);
  const [editUsername, setEditUsername] = useState(user?.username || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // Incident reports data
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);

  // Search & Filter for My Reports view
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Embedded Report Incident Form state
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

  useEffect(() => {
    if (user) {
      setEditUsername(user.username || "");
    }
  }, [user]);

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
    fetchMyReports();
  }, [fetchMyReports]);

  const normalizeStatus = (status) => {
    if (status === "In Review" || status === "Under Review" || status === "In Progress") {
      return "In Review";
    }
    if (status === "Resolved" || status === "Dismissed") {
      return "Resolved";
    }
    return "Pending";
  };

  // Compute live dynamic statistics from backend data (strictly 3 statuses: Pending, In Review, Resolved)
  const totalCount = reports.length;
  const pendingCount = reports.filter((r) => normalizeStatus(r.status) === "Pending").length;
  const inReviewCount = reports.filter((r) => normalizeStatus(r.status) === "In Review").length;
  const resolvedCount = reports.filter((r) => normalizeStatus(r.status) === "Resolved").length;

  // Handle Profile Update in the side bar
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileError("");

    if (newPassword && newPassword.length < 6) {
      setProfileError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword && newPassword !== confirmNewPassword) {
      setProfileError("New passwords do not match.");
      return;
    }

    setProfileLoading(true);

    try {
      const payload = { username: editUsername.trim() };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await updateProfile(payload);
      setProfileLoading(false);

      if (res.ok) {
        showSuccess("Profile updated successfully!");
        setProfileMsg("");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        const errText = res.error || "Failed to update profile.";
        setProfileError(errText);
        showError(errText);
      }
    } catch {
      setProfileLoading(false);
      setProfileError("Failed to update profile.");
      showError("Failed to update profile.");
    }
  };

  // Handle Report Form Input Change
  const handleReportInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setReportFormData({
      ...reportFormData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Submit Report Incident from inside the dashboard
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

      // Refresh incident list
      fetchMyReports();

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

  const getPillBadgeClass = (status) => {
    const norm = normalizeStatus(status);
    switch (norm) {
      case "Pending":
        return "pill-badge pending";
      case "In Review":
        return "pill-badge review";
      case "Resolved":
        return "pill-badge resolved";
      default:
        return "pill-badge pending";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  // Filtered reports for My Reports view
  const filteredReports = reports.filter((r) => {
    const cleanStatus = normalizeStatus(r.status);
    const matchesStatus = statusFilter === "All" || cleanStatus === statusFilter;
    const matchesSearch =
      r.referenceId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className={`app-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
      {/* ── Left Sidebar (Hidden by default, slides in on hamburger click) ── */}
      <Sidebar
        role="student"
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setReportSubmitSuccess(null);
        }}
        onProfileClick={() => setProfileBarOpen(true)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        {/* ── Top Navbar with Hamburger Icon (☰), Notification Bell, and Profile Chip ── */}
        <DashboardNavbar
          title="Student Dashboard"
          subtitle="Welcome to Sentra — Your Safety Matters"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />

        <main className="page-content" style={{ padding: "28px 32px" }}>
          {/* ══════════════════════════════════════════════════════════════════
              VIEW 1: DASHBOARD OVERVIEW (Exact match to Image 2)
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "dashboard" && (
            <>
              {/* ── 4 Stat Cards in a row (Image 2 style) ── */}
              <div
                className="stat-cards-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "18px",
                  marginBottom: "28px",
                }}
              >
                {/* Card 1: Reports Submitted */}
                <div className="student-stat-card">
                  <div className="student-card-top">
                    <div className="student-card-icon blue-bg">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                    </div>
                    <span className="student-card-label">Reports Submitted</span>
                  </div>
                  <h2 className="student-card-value">{totalCount}</h2>
                </div>

                {/* Card 2: Pending (Yellow Pastel) */}
                <div className="student-stat-card yellow-tint">
                  <div className="student-card-top">
                    <div className="student-card-icon yellow-bg">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </div>
                    <span className="student-card-label yellow">Pending</span>
                  </div>
                  <h2 className="student-card-value yellow">{pendingCount}</h2>
                </div>

                {/* Card 3: In Review (Blue Pastel) */}
                <div className="student-stat-card blue-tint">
                  <div className="student-card-top">
                    <div className="student-card-icon sky-bg">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    </div>
                    <span className="student-card-label blue">In Review</span>
                  </div>
                  <h2 className="student-card-value blue">{inReviewCount}</h2>
                </div>

                {/* Card 4: Resolved (Green Pastel) */}
                <div className="student-stat-card green-tint">
                  <div className="student-card-top">
                    <div className="student-card-icon green-bg">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                    <span className="student-card-label green">Resolved</span>
                  </div>
                  <h2 className="student-card-value green">{resolvedCount}</h2>
                </div>
              </div>

              {/* ── Recent Reports Table (Image 2 style) ── */}
              <div className="recent-reports-card">
                <div className="recent-reports-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <h3 style={{ margin: 0 }}>Recent Reports</h3>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    {/* Status Filter UI/UX matching the reference image */}
                    <StatusDropdown
                      value={recentStatusFilter}
                      onChange={setRecentStatusFilter}
                    />
                    <button
                      type="button"
                      className="view-all-btn"
                      onClick={() => setActiveTab("reports")}
                    >
                      View All
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                    <div className="spinner" style={{ margin: "0 auto 12px" }}></div>
                    <p style={{ margin: 0, fontSize: "14px" }}>Loading reports...</p>
                  </div>
                ) : reports.length === 0 ? (
                  <div className="student-empty-state">
                    <div className="student-empty-icon-wrap">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="12" y1="18" x2="12" y2="12"></line>
                        <line x1="9" y1="15" x2="15" y2="15"></line>
                      </svg>
                    </div>
                    <h4 className="student-empty-title">No Reports Submitted Yet</h4>
                    <p className="student-empty-desc">
                      You haven't filed any campus safety incident reports yet. When you submit a confidential report, it will appear here.
                    </p>
                    <button
                      type="button"
                      className="student-empty-action-btn"
                      onClick={() => setActiveTab("report")}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      File Incident Report
                    </button>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="sentra-table">
                      <thead>
                        <tr>
                          <th>Reference ID</th>
                          <th>Category</th>
                          <th>Status</th>
                          <th>Submitted On</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports
                          .filter((r) => recentStatusFilter === "All" || r.status === recentStatusFilter)
                          .slice(0, 5)
                          .map((report) => (
                          <tr
                            key={report._id}
                            style={{ cursor: "pointer" }}
                            onClick={() => setSelectedReport(report)}
                            title="Click to view details"
                          >
                            <td>
                              <strong style={{ color: "#1e293b", fontWeight: 700 }}>
                                {report.referenceId}
                              </strong>
                            </td>
                            <td style={{ color: "#334155", fontWeight: 500 }}>
                              {report.category}
                            </td>
                            <td>
                              <span className={getPillBadgeClass(report.status)}>
                                {normalizeStatus(report.status)}
                              </span>
                            </td>
                            <td style={{ color: "#64748b" }}>
                              {formatDate(report.createdAt)}
                            </td>
                          </tr>
                        ))}
                        {reports.filter((r) => recentStatusFilter === "All" || normalizeStatus(r.status) === recentStatusFilter).length === 0 && (
                          <tr>
                            <td colSpan="4" style={{ textAlign: "center", padding: "28px", color: "#64748b", fontSize: "13px" }}>
                              No recent reports found with status "{recentStatusFilter}".
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ══════════════════════════════════════════════════════════════════
              VIEW 2: REPORT INCIDENT (Embedded in Dashboard)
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
                      onClick={() => setActiveTab("reports")}
                      style={{ padding: "8px 18px", fontSize: "13px" }}
                    >
                      View in My Reports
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
                      id="isAnonCheckbox"
                      name="isAnonymous"
                      checked={reportFormData.isAnonymous}
                      onChange={handleReportInputChange}
                      disabled={submittingReport}
                    />
                    <label htmlFor="isAnonCheckbox" style={{ fontSize: "13px", color: "#334155", cursor: "pointer", fontWeight: 500 }}>
                      🔒 Submit Anonymously (Identity stripped from officer & staff views)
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
              VIEW 3: MY REPORTS (Embedded in Dashboard)
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "reports" && (
            <div className="recent-reports-card">
              <div className="reports-mgmt-header">
                <div className="reports-mgmt-title-row">
                  <div>
                    <h3 className="reports-mgmt-title">
                      My Reported Incidents <span className="reports-count-pill">({filteredReports.length})</span>
                    </h3>
                    <p className="reports-mgmt-subtitle">
                      Track progress, investigation updates, and official institutional outcomes.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="file-report-header-btn"
                    onClick={() => setActiveTab("report")}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    File Report
                  </button>
                </div>

                <div className="reports-mgmt-filter-row">
                  <div className="search-input-box">
                    <svg className="search-box-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input
                      type="text"
                      placeholder="Search Ref ID or Category..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-box-input"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setSearchTerm("")}
                        title="Clear search"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <StatusDropdown
                    value={statusFilter}
                    onChange={setStatusFilter}
                  />

                  {(searchTerm || statusFilter !== "All") && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setSearchTerm("");
                        setStatusFilter("All");
                      }}
                      style={{ height: "38px", padding: "0 14px", fontSize: "12px", borderRadius: "8px" }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              {loading ? (
                <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
                  <div className="spinner" style={{ margin: "0 auto 12px" }}></div>
                  <p style={{ margin: 0, fontSize: "14px" }}>Loading incidents...</p>
                </div>
              ) : filteredReports.length === 0 ? (
                <div className="student-empty-state">
                  <div className="student-empty-icon-wrap">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      <line x1="11" y1="8" x2="11" y2="14"></line>
                      <line x1="8" y1="11" x2="14" y2="11"></line>
                    </svg>
                  </div>
                  <h4 className="student-empty-title">No Incident Reports Found</h4>
                  <p className="student-empty-desc">
                    {searchTerm || statusFilter !== "All"
                      ? "No reports match your search criteria. Try adjusting your search term or clearing filters."
                      : "You haven't filed any reports yet. When you submit a confidential report, it will appear here."}
                  </p>
                  <button
                    type="button"
                    className="student-empty-action-btn"
                    onClick={() => {
                      if (searchTerm || statusFilter !== "All") {
                        setSearchTerm("");
                        setStatusFilter("All");
                      } else {
                        setActiveTab("report");
                      }
                    }}
                  >
                    {searchTerm || statusFilter !== "All" ? (
                      "Clear Filters"
                    ) : (
                      <>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Report an Incident
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="sentra-table">
                    <thead>
                      <tr>
                        <th>Reference ID</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted On</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.map((report) => (
                        <tr key={report._id}>
                          <td>
                            <strong style={{ color: "#1e293b" }}>{report.referenceId}</strong>
                          </td>
                          <td>{report.category}</td>
                          <td>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "2px 8px",
                                borderRadius: "4px",
                                fontSize: "11px",
                                fontWeight: 700,
                                background:
                                  report.priority === "Critical" || report.priority === "High"
                                    ? "#fee2e2"
                                    : "#eff6ff",
                                color:
                                  report.priority === "Critical" || report.priority === "High"
                                    ? "#dc2626"
                                    : "#2563eb",
                              }}
                            >
                              {report.priority || "Medium"}
                            </span>
                          </td>
                          <td>
                            <span className={getPillBadgeClass(report.status)}>
                              {normalizeStatus(report.status)}
                            </span>
                          </td>
                          <td style={{ color: "#64748b" }}>
                            {formatDate(report.createdAt)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="view-all-btn"
                              onClick={() => setSelectedReport(report)}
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
          )}

          {/* ══════════════════════════════════════════════════════════════════
              VIEW 4: AWARENESS HUB (Embedded in Dashboard)
             ══════════════════════════════════════════════════════════════════ */}
          {activeTab === "awareness" && (
            <div className="recent-reports-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <div>
                  <h3 style={{ margin: "0 0 4px 0", fontSize: "20px" }}>Campus Awareness & Safety Guidance</h3>
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                    Safety resources, emergency protocols, and support services for our university community.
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

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px" }}>
                <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <h4 style={{ margin: "0 0 10px 0", color: "#1e3a8a", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>🛡️</span> Safety Guidelines
                  </h4>
                  <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "#475569", lineHeight: "1.8" }}>
                    <li>Keep emergency helpline numbers saved on speed dial.</li>
                    <li>Utilize campus designated well-lit night paths after 8:00 PM.</li>
                    <li>Report broken corridor lighting and malfunctioning security doors promptly.</li>
                    <li>Never leave personal belongings unattended in libraries or labs.</li>
                  </ul>
                </div>

                <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <h4 style={{ margin: "0 0 10px 0", color: "#1e3a8a", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>📞</span> 24/7 Helplines
                  </h4>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "13px", color: "#475569", lineHeight: "2" }}>
                    <li><strong>Campus Dispatch Control:</strong> +1 (800) 555-SAFE</li>
                    <li><strong>Campus Medical Emergency:</strong> +1 (800) 555-MED1</li>
                    <li><strong>Student Counseling Support:</strong> +1 (800) 555-CARE</li>
                    <li><strong>Women Helpline / Grievance:</strong> +1 (800) 555-HELP</li>
                  </ul>
                </div>

                <div style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <h4 style={{ margin: "0 0 10px 0", color: "#1e3a8a", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>🤝</span> Incident Prevention
                  </h4>
                  <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "#475569", lineHeight: "1.8" }}>
                    <li>Zero tolerance policy regarding bullying, ragging, or discrimination.</li>
                    <li>Whistleblower protections are enforced by university compliance.</li>
                    <li>Digital safety guidelines apply to all collegiate discussion portals.</li>
                    <li>Bystander intervention support is available to all students.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          PROFILE SLIDE-OVER BAR / DRAWER (Opened via Profile in sidebar or topbar)
         ══════════════════════════════════════════════════════════════════ */}
      {profileBarOpen && (
        <>
          {/* Backdrop Overlay */}
          <div
            className="profile-drawer-backdrop"
            onClick={() => setProfileBarOpen(false)}
          />

          {/* Slide-in Bar / Drawer Panel */}
          <div className="profile-drawer-panel">
            <div className="profile-drawer-header">
              <h3>
                <span>👤</span> Student Profile
              </h3>
              <button
                type="button"
                className="profile-drawer-close"
                onClick={() => setProfileBarOpen(false)}
                aria-label="Close Profile"
              >
                ✕
              </button>
            </div>

            <div className="profile-drawer-content">
              {/* Profile Avatar Hero */}
              <div className="profile-avatar-hero">
                <div className="profile-avatar-circle">
                  {initials}
                </div>
                <h3 className="profile-avatar-name">{user?.name}</h3>
                <p className="profile-avatar-email">{user?.email}</p>
                <span className="profile-role-pill">Student</span>
              </div>

              {/* Student Verified Record (Read-Only) */}
              <div className="profile-info-section">
                <div className="profile-info-row">
                  <span className="profile-info-label">Full Name</span>
                  <span className="profile-info-val">{user?.name}</span>
                </div>
                <div className="profile-info-row">
                  <span className="profile-info-label">Gmail Address</span>
                  <span className="profile-info-val">{user?.email}</span>
                </div>
                <div className="profile-info-row">
                  <span className="profile-info-label">Current Username</span>
                  <span className="profile-info-val">@{user?.username}</span>
                </div>
                <div className="profile-info-row">
                  <span className="profile-info-label">Role</span>
                  <span className="profile-info-val" style={{ textTransform: "capitalize" }}>{user?.role || "Student"}</span>
                </div>
              </div>

              {/* Edit Profile & Credentials Form */}
              <div className="profile-edit-box">
                <h4>
                  <span>⚙️</span> Edit Profile & Credentials
                </h4>

                {profileError && (
                  <div className="auth-error-banner" style={{ marginBottom: "14px" }}>
                    ⚠️ {profileError}
                  </div>
                )}

                <form onSubmit={handleProfileSubmit}>
                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                      Username (Editable & Unique)
                    </label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      required
                      disabled={profileLoading}
                      className="sentra-input"
                      style={{ marginBottom: "10px" }}
                    />
                  </div>

                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                      Current Password (if changing password)
                    </label>
                    <input
                      type="password"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={profileLoading}
                      className="sentra-input"
                      style={{ marginBottom: "8px" }}
                    />

                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                      New Password
                    </label>
                    <input
                      type="password"
                      placeholder="New password (min 6 characters)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={profileLoading}
                      className="sentra-input"
                      style={{ marginBottom: "8px" }}
                    />

                    <label style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, display: "block", marginBottom: "4px" }}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      disabled={profileLoading}
                      className="sentra-input"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={profileLoading}
                    style={{ width: "100%", padding: "10px", fontSize: "13px", borderRadius: "6px", fontWeight: 600 }}
                  >
                    {profileLoading ? "Saving Changes..." : "Save Profile Changes"}
                  </button>
                </form>
              </div>

              {/* Drawer Logout button */}
              <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #e2e8f0" }}>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setProfileBarOpen(false);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px",
                    background: "#fef2f2",
                    color: "#dc2626",
                    border: "1px solid #fecaca",
                    borderRadius: "8px",
                    fontWeight: 600,
                    fontSize: "13px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <span>🚪</span> Logout from Sentra
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          INCIDENT DETAILS MODAL
         ══════════════════════════════════════════════════════════════════ */}
      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge-ref">{selectedReport.referenceId}</span>
                <h3 style={{ margin: "4px 0 0 0" }}>{selectedReport.title}</h3>
              </div>
              <button className="close-btn" onClick={() => setSelectedReport(null)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div>
                  <span className="detail-label">Status</span>
                  <span className={getPillBadgeClass(selectedReport.status)}>
                    {normalizeStatus(selectedReport.status)}
                  </span>
                </div>
                <div>
                  <span className="detail-label">Category</span>
                  <strong>{selectedReport.category}</strong>
                </div>
                <div>
                  <span className="detail-label">Priority</span>
                  <strong style={{ color: selectedReport.priority === "Critical" ? "#dc2626" : "#2563eb" }}>
                    {selectedReport.priority || "Medium"}
                  </strong>
                </div>
                <div>
                  <span className="detail-label">Location</span>
                  <strong>{selectedReport.location}</strong>
                </div>
                <div>
                  <span className="detail-label">Reported On</span>
                  <strong>{new Date(selectedReport.createdAt).toLocaleString()}</strong>
                </div>
                <div>
                  <span className="detail-label">Assigned Handler</span>
                  <strong>{selectedReport.assignedTo && selectedReport.assignedTo !== "Unassigned" ? selectedReport.assignedTo : "Not Assigned"}</strong>
                </div>
              </div>

              <div style={{ marginTop: "1.2rem" }}>
                <span className="detail-label">Description</span>
                <p style={{ margin: "4px 0 0 0", color: "#334155", background: "#f8fafc", padding: "12px", borderRadius: "6px", lineHeight: "1.5" }}>
                  {selectedReport.description}
                </p>
              </div>

              {selectedReport.attachments && selectedReport.attachments.length > 0 && (
                <div style={{ marginTop: "1.2rem" }}>
                  <span className="detail-label">Evidence Attachments</span>
                  <div style={{ display: "flex", gap: "10px", marginTop: "6px", flexWrap: "wrap" }}>
                    {selectedReport.attachments.map((att, i) => {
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
                          <span>{att.originalName || `Attachment ${i + 1}`}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedReport.outcome?.summary && (
                <div style={{ marginTop: "1.2rem", background: "#ecfdf5", border: "1px solid #a7f3d0", padding: "12px", borderRadius: "8px" }}>
                  <h4 style={{ margin: "0 0 4px 0", color: "#065f46" }}>Official Institutional Resolution</h4>
                  <p style={{ margin: "0 0 4px 0", color: "#047857", fontSize: "14px" }}>{selectedReport.outcome.summary}</p>
                  {selectedReport.outcome.actionTaken && (
                    <p style={{ margin: 0, color: "#059669", fontSize: "13px" }}>
                      <strong>Action Taken:</strong> {selectedReport.outcome.actionTaken}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedReport(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
