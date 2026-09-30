import { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import StatusDropdown from "../components/StatusDropdown";
import API from "../services/api";
import "../App.css";
import "./Dashboard.css";

function AdminDashboard() {
  // Sidebar hidden by default, toggled via hamburger menu
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const [assigneeName, setAssigneeName] = useState("");
  const [outcomeSummary, setOutcomeSummary] = useState("");
  const [outcomeAction, setOutcomeAction] = useState("");

  // Admin User Management States (Requirements 39 & 40)
  const [activeTab, setActiveTab] = useState("incidents"); // "incidents" | "users"
  const [userList, setUserList] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserUsername, setNewUserUsername] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("student");
  const [userActionMsg, setUserActionMsg] = useState("");
  const [userActionErr, setUserActionErr] = useState("");
  const [userSearchQuery, setUserSearchQuery] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setUserLoading(true);
      const res = await API.get("/auth/admin/users");
      setUserList(res.data.users || []);
    } catch (err) {
      console.error("Error loading users:", err);
    } finally {
      setUserLoading(false);
    }
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserActionMsg("");
    setUserActionErr("");

    if (!newUserName || !newUserUsername || !newUserEmail || !newUserPassword) {
      setUserActionErr("All fields are required.");
      return;
    }

    try {
      setActionLoading(true);
      const res = await API.post("/auth/admin/users", {
        name: newUserName,
        username: newUserUsername,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole,
      });

      setUserActionMsg(res.data.message || `Created ${newUserRole} successfully.`);
      setNewUserName("");
      setNewUserUsername("");
      setNewUserEmail("");
      setNewUserPassword("");
      fetchUsers();
    } catch (err) {
      console.error("Failed to create user:", err);
      setUserActionErr(err.response?.data?.message || "Failed to create user account.");
    } finally {
      setActionLoading(false);
    }
  };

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
      <Sidebar
        role="admin"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <DashboardNavbar
          title="Admin Dashboard"
          subtitle="Monitor and manage all incident reports across campus"
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />

        <main className="page-content">
          {/* Admin Navigation Tabs */}
          <div className="admin-tab-nav">
            <button
              className={`admin-tab-btn ${activeTab === "incidents" ? "active" : ""}`}
              onClick={() => setActiveTab("incidents")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Incident Management
            </button>
            <button
              className={`admin-tab-btn ${activeTab === "users" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("users");
                fetchUsers();
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              User Management
            </button>
          </div>

          {activeTab === "users" ? (
            /* ── User Management Section ── */
            <div>
              {userActionMsg && (
                <div className="auth-success-banner" style={{ marginBottom: "1rem" }}>
                  ✓ {userActionMsg}
                </div>
              )}
              {userActionErr && (
                <div className="auth-error-banner" style={{ marginBottom: "1rem" }}>
                  ⚠️ {userActionErr}
                </div>
              )}

              {/* Quick Preset Role Filters / Add buttons */}
              <div className="user-preset-container">
                <button
                  className={`user-preset-btn ${newUserRole === "student" ? "active" : ""}`}
                  onClick={() => setNewUserRole("student")}
                >
                  <span>🎓</span> + Add Student
                </button>
                <button
                  className={`user-preset-btn ${newUserRole === "staff" ? "active" : ""}`}
                  onClick={() => setNewUserRole("staff")}
                >
                  <span>👨‍🏫</span> + Add Staff
                </button>
                <button
                  className={`user-preset-btn ${newUserRole === "admin" ? "active" : ""}`}
                  onClick={() => setNewUserRole("admin")}
                >
                  <span>👑</span> + Add Admin
                </button>
              </div>

              {/* User Creation Form */}
              <div className="dashboard-card shadow-sm">
                <div className="card-header-flex" style={{ marginBottom: "14px", paddingBottom: "12px" }}>
                  <h4 className="card-heading">
                    Create New {newUserRole === "student" ? "Student Account" : newUserRole === "staff" ? "Staff Member" : "Admin User"}
                  </h4>
                </div>
                <form onSubmit={handleCreateUser}>
                  <div className="user-form-grid">
                    <div className="user-form-field">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. John Doe"
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        required
                        className="sentra-input"
                      />
                    </div>
                    <div className="user-form-field">
                      <label>Username *</label>
                      <input
                        type="text"
                        placeholder="e.g. jdoe"
                        value={newUserUsername}
                        onChange={(e) => setNewUserUsername(e.target.value)}
                        required
                        className="sentra-input"
                      />
                    </div>
                    <div className="user-form-field">
                      <label>Gmail Address *</label>
                      <input
                        type="email"
                        placeholder="e.g. jdoe@gmail.com"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        required
                        className="sentra-input"
                      />
                    </div>
                    <div className="user-form-field">
                      <label>Initial Password *</label>
                      <input
                        type="password"
                        placeholder="Min 6 characters"
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        required
                        className="sentra-input"
                      />
                    </div>
                    <div className="user-form-field">
                      <label>Assigned Role *</label>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="sentra-select"
                        style={{ width: "100%" }}
                      >
                        <option value="student">Student</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary" disabled={actionLoading}>
                    {actionLoading ? "Creating..." : "Create Login"}
                  </button>
                </form>
              </div>

              {/* Users Table Card */}
              <div className="dashboard-card shadow-sm">
                <div className="card-header-flex">
                  <div className="card-heading-group">
                    <h3 className="card-heading">
                      All Registered Users
                    </h3>
                    <span className="user-count-badge">{userList.length}</span>
                  </div>

                  <div className="card-header-actions">
                    <div className="user-search-input-wrapper">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                      <input
                        type="text"
                        placeholder="Search name, username, email..."
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="sentra-input user-search-input"
                      />
                    </div>

                    <button className="btn-secondary" onClick={fetchUsers} disabled={userLoading}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={userLoading ? "spin" : ""}>
                        <path d="M23 4v6h-6" />
                        <path d="M1 20v-6h6" />
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                      </svg>
                      {userLoading ? "Refreshing..." : "Refresh Users"}
                    </button>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Full Name</th>
                        <th>Username</th>
                        <th>Gmail Address</th>
                        <th>Role</th>
                        <th>Registered Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userList
                        .filter((u) => {
                          if (!userSearchQuery) return true;
                          const q = userSearchQuery.toLowerCase();
                          return (
                            (u.name && u.name.toLowerCase().includes(q)) ||
                            (u.username && u.username.toLowerCase().includes(q)) ||
                            (u.email && u.email.toLowerCase().includes(q)) ||
                            (u.role && u.role.toLowerCase().includes(q))
                          );
                        })
                        .map((u) => {
                          const initial = u.name ? u.name.charAt(0).toUpperCase() : u.username ? u.username.charAt(0).toUpperCase() : "U";
                          const roleClass = u.role === "admin" ? "admin" : u.role === "staff" ? "staff" : "student";
                          return (
                            <tr key={u.id || u._id || u.username}>
                              <td>
                                <div className="user-name-cell">
                                  <div className={`user-avatar-chip ${roleClass}`}>
                                    {initial}
                                  </div>
                                  <span className="user-name-text">{u.name}</span>
                                </div>
                              </td>
                              <td>
                                <span className="username-tag">@{u.username}</span>
                              </td>
                              <td>
                                <div className="email-cell-box">
                                  <svg className="email-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                    <polyline points="22,6 12,13 2,6" />
                                  </svg>
                                  {u.email}
                                </div>
                              </td>
                              <td>
                                <span className={`role-badge-pill ${roleClass}`}>
                                  {u.role === "admin" && "👑 "}
                                  {u.role === "staff" && "👨‍🏫 "}
                                  {u.role === "student" && "🎓 "}
                                  {u.role}
                                </span>
                              </td>
                              <td>
                                <span className="registered-date-text">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                  </svg>
                                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "9/30/2026"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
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

                  <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "nowrap" }}>
                    <input
                      type="text"
                      placeholder="Search ref ID or title..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="sentra-input"
                      style={{ width: "240px", flexShrink: 0, margin: 0 }}
                    />

                    <StatusDropdown
                      value={statusFilter}
                      onChange={(val) => setStatusFilter(val)}
                    />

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
                                {normalizeStatus(incident.status)}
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

              {/* Centered Incident Details & Triage Modal */}
              {selectedIncident && (
                <div className="modal-overlay" onClick={() => setSelectedIncident(null)}>
                  <div
                    className="modal-content"
                    onClick={(e) => e.stopPropagation()}
                    style={{ maxWidth: "620px", padding: "24px", overflowY: "auto", maxHeight: "90vh" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "12px", borderBottom: "1px solid #f1f5f9" }}>
                      <h3 style={{ margin: 0, fontSize: "1.2rem", color: "#0f172a" }}>Incident Details & Triage</h3>
                      <button
                        className="close-btn"
                        onClick={() => setSelectedIncident(null)}
                        style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ marginTop: "1rem", fontSize: "0.92rem", color: "#334155" }}>
                      <p><strong>Ref ID:</strong> <span style={{ color: "#2563eb", fontWeight: 600 }}>{selectedIncident.referenceId}</span></p>
                      <p><strong>Title:</strong> {selectedIncident.title}</p>
                      <p><strong>Category:</strong> {selectedIncident.category}</p>
                      <p><strong>Location:</strong> {selectedIncident.location}</p>
                      <p><strong>Description:</strong> {selectedIncident.description}</p>
                      <p>
                        <strong>Current Status:</strong>{" "}
                        <span className={`status-badge ${getStatusColor(selectedIncident.status)}`}>
                          {normalizeStatus(selectedIncident.status)}
                        </span>
                      </p>
                      <p><strong>Assigned To:</strong> {selectedIncident.assignedTo || "Unassigned"}</p>

                      {selectedIncident.attachments && selectedIncident.attachments.length > 0 && (
                        <div style={{ marginTop: "0.8rem", padding: "0.8rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <strong>Attachment:</strong>
                          {selectedIncident.attachments.map((att, index) => (
                            <div key={index} style={{ marginTop: "0.4rem" }}>
                              <a
                                href={`http://localhost:5000${att.path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "#2563eb", fontWeight: 500, wordBreak: "break-all" }}
                              >
                                📎 {att.originalName || att.filename || "View Attachment"}
                              </a>
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedIncident.outcome?.summary && (
                        <div style={{ background: "#f0fdf4", padding: "0.8rem", borderRadius: "8px", marginTop: "0.8rem", border: "1px solid #bbf7d0" }}>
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
                          style={{ padding: "0.4rem 0.8rem", background: "#fef3c7", border: "1px solid #f59e0b", color: "#92400e", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}
                        >
                          Pending
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedIncident._id, "In Review")}
                          disabled={actionLoading}
                          style={{ padding: "0.4rem 0.8rem", background: "#e0e7ff", border: "1px solid #4f46e5", color: "#3730a3", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}
                        >
                          In Review
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedIncident._id, "Resolved")}
                          disabled={actionLoading}
                          style={{ padding: "0.4rem 0.8rem", background: "#d1fae5", border: "1px solid #10b981", color: "#065f46", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}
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
                            className="sentra-input"
                            style={{ flex: 1 }}
                          />
                          <button
                            type="submit"
                            className="btn-primary"
                            disabled={actionLoading || !assigneeName.trim()}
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
                          className="sentra-input"
                          style={{ width: "100%", marginBottom: "0.5rem" }}
                        />
                        <input
                          type="text"
                          placeholder="Action taken (optional)..."
                          value={outcomeAction}
                          onChange={(e) => setOutcomeAction(e.target.value)}
                          className="sentra-input"
                          style={{ width: "100%", marginBottom: "0.5rem" }}
                        />
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={actionLoading || !outcomeSummary.trim()}
                          style={{ width: "100%", background: "#059669", borderColor: "#047857" }}
                        >
                          Record Outcome & Close
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  </div>
);
}

export default AdminDashboard;
