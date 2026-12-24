import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import StatusDropdown from "../components/StatusDropdown";
import API, { API_ORIGIN } from "../services/api";
import { useToast } from "../context/ToastContext";
import "../App.css";
import "./Dashboard.css";

const defaultProfessors = [
  "Prof. Amit Sharma",
  "Prof. Priya Deshmukh",
  "Prof. Rahul Patil",
  "Prof. Sneha Kulkarni",
  "Prof. Anjali Mehta",
  "Prof. Rohan Shah",
  "Prof. Neha Joshi",
  "Prof. Karan Singh",
  "Prof. Pooja More",
  "Prof. Sagar Jadhav",
];

function AdminDashboard() {
  const { showToast, showSuccess, showError } = useToast();
  // Sidebar hidden by default, toggled via hamburger menu
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inReview: 0,
    resolved: 0,
    categories: {},
    intakeVsCleared: { intake: 0, cleared: 0, inProgress: 0 },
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

  // Quick inline table assignment states
  const [pendingAssignments, setPendingAssignments] = useState({});
  const [assigningIncidentId, setAssigningIncidentId] = useState(null);

  // Admin Tab & User Management States
  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" | "incidents" | "staff-mgmt" | "student-mgmt" | "awareness"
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
  const [showAllUsers, setShowAllUsers] = useState(false);
  const usersTableRef = useRef(null);

  useEffect(() => {
    setShowAllUsers(false);
  }, [activeTab]);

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

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const [deletingUserId, setDeletingUserId] = useState(null);

  const staffOptions = useMemo(() => {
    const mongoStaff = userList
      .filter((u) => (u.role === "staff" || u.role === "admin") && u.name)
      .map((u) => u.name);
    if (mongoStaff.length > 0) {
      return Array.from(new Set(mongoStaff));
    }
    return defaultProfessors;
  }, [userList]);

  // Derived user counts & active metrics for User Management pages
  const staffUsers = useMemo(() => {
    return userList.filter((u) => u.role === "staff" || u.role === "admin");
  }, [userList]);

  const studentUsers = useMemo(() => {
    return userList.filter((u) => u.role === "student");
  }, [userList]);

  const staffCount = staffUsers.length;
  const studentCount = studentUsers.length;

  const staffLoggedInCount = useMemo(() => {
    return staffUsers.filter((u) => u.lastLogin).length;
  }, [staffUsers]);

  const studentLoggedInCount = useMemo(() => {
    return studentUsers.filter((u) => u.lastLogin).length;
  }, [studentUsers]);

  const activeStaffHandlers = useMemo(() => {
    const handlers = new Set();
    incidents.forEach((inc) => {
      if (inc.assignedTo) handlers.add(inc.assignedTo);
    });
    return handlers.size;
  }, [incidents]);

  const studentsWithReportsCount = useMemo(() => {
    const studentIds = new Set(studentUsers.map((s) => String(s._id || s.id)));
    const studentEmails = new Set(studentUsers.map((s) => (s.email || "").toLowerCase()));
    const studentUsernames = new Set(studentUsers.map((s) => (s.username || "").toLowerCase()));

    const uniqueStudentReporters = new Set();

    incidents.forEach((inc) => {
      let matchedStudentKey = null;

      // 1. Check reporter object populated by backend
      if (inc.reporter) {
        if (typeof inc.reporter === "object") {
          const id = String(inc.reporter._id || inc.reporter.id || "");
          const email = (inc.reporter.email || "").toLowerCase();
          const username = (inc.reporter.username || "").toLowerCase();
          const role = inc.reporter.role;

          if (
            role === "student" ||
            studentIds.has(id) ||
            studentEmails.has(email) ||
            studentUsernames.has(username)
          ) {
            matchedStudentKey = id || email || username;
          }
        } else if (typeof inc.reporter === "string") {
          const id = String(inc.reporter);
          if (studentIds.has(id)) {
            matchedStudentKey = id;
          }
        }
      }

      // 2. Fallback check by reporterName if non-anonymous and matched to student account
      if (
        !matchedStudentKey &&
        inc.reporterName &&
        !inc.isAnonymous &&
        inc.reporterName.toLowerCase() !== "anonymous reporter" &&
        inc.reporterName.toLowerCase() !== "anonymous"
      ) {
        const name = inc.reporterName.toLowerCase();
        const found = studentUsers.find(
          (s) =>
            (s.name && s.name.toLowerCase() === name) ||
            (s.username && s.username.toLowerCase() === name)
        );
        if (found) {
          matchedStudentKey = String(found._id || found.id || found.email);
        }
      }

      // 3. Fallback check for reportedBy if present
      if (!matchedStudentKey && inc.reportedBy) {
        if (typeof inc.reportedBy === "object") {
          const id = String(inc.reportedBy._id || inc.reportedBy.id || "");
          const email = (inc.reportedBy.email || "").toLowerCase();
          if (studentIds.has(id) || studentEmails.has(email)) {
            matchedStudentKey = id || email;
          }
        } else {
          const val = String(inc.reportedBy);
          if (studentIds.has(val)) {
            matchedStudentKey = val;
          }
        }
      }

      if (matchedStudentKey) {
        uniqueStudentReporters.add(matchedStudentKey);
      }
    });

    return uniqueStudentReporters.size;
  }, [incidents, studentUsers]);

  const recentStudentsCount = useMemo(() => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return studentUsers.filter((u) => u.createdAt && new Date(u.createdAt) > thirtyDaysAgo).length;
  }, [studentUsers]);

  const adminRoleCount = useMemo(() => {
    return userList.filter((u) => u.role === "admin").length;
  }, [userList]);

  const filteredUsers = useMemo(() => {
    const targetList = activeTab === "staff-mgmt" ? staffUsers : studentUsers;
    if (!userSearchQuery.trim()) return targetList;
    const q = userSearchQuery.toLowerCase().trim();
    return targetList.filter(
      (u) =>
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q))
    );
  }, [activeTab, staffUsers, studentUsers, userSearchQuery]);

  const displayedUsers = useMemo(() => {
    if (userSearchQuery.trim()) {
      return filteredUsers;
    }
    if (!showAllUsers && filteredUsers.length > 5) {
      return filteredUsers.slice(0, 5);
    }
    return filteredUsers;
  }, [filteredUsers, showAllUsers, userSearchQuery]);

  const formatLastLogin = (dateStr) => {
    if (!dateStr) return { text: "Never logged in", isRecent: false };
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 5) return { text: "Active just now", isRecent: true };
    if (diffMins < 60) return { text: `${diffMins}m ago`, isRecent: true };
    if (diffHours < 24) return { text: `${diffHours}h ago`, isRecent: true };
    if (diffDays === 1) return { text: "Yesterday", isRecent: false };
    if (diffDays < 7) return { text: `${diffDays}d ago`, isRecent: false };
    return {
      text: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      isRecent: false,
    };
  };

  const handleDeleteUser = async (user) => {
    if (!user || (!user.id && !user._id)) return;
    const targetId = user.id || user._id;

    const confirmMsg = `Are you sure you want to permanently delete ${user.role} "${user.name}" (@${user.username})? This will delete them from everywhere.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setDeletingUserId(targetId);

      await API.delete(`/auth/admin/users/${targetId}`);
      showSuccess("User deleted successfully!");

      // Optimistically remove user from userList
      setUserList((prev) => prev.filter((u) => u.id !== targetId && u._id !== targetId));

      // Refresh users and incidents to keep assignments and counts in sync
      fetchUsers();
      fetchData();
    } catch (err) {
      console.error("Failed to delete user:", err);
      const errMsg = err.response?.data?.message || "Failed to delete user.";
      showError(errMsg);
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    if (!newUserName || !newUserUsername || !newUserEmail || !newUserPassword) {
      showError("All fields are required.");
      return;
    }

    try {
      setActionLoading(true);
      await API.post("/auth/admin/users", {
        name: newUserName,
        username: newUserUsername,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole,
      });

      showSuccess("User updated successfully!");
      setNewUserName("");
      setNewUserUsername("");
      setNewUserEmail("");
      setNewUserPassword("");
      fetchUsers();
    } catch (err) {
      console.error("Failed to create user:", err);
      showError(err.response?.data?.message || "Failed to create user account.");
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
      showSuccess("Incident status updated successfully!");
      fetchData();
      if (selectedIncident && selectedIncident._id === id) {
        setSelectedIncident((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      showError("Failed to update status.");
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
      showSuccess("Incident assigned successfully!");
      setAssigneeName("");
      fetchData();
      setSelectedIncident((prev) => ({
        ...prev,
        assignedTo: assigneeName.trim(),
        status: "In Review",
      }));
    } catch (err) {
      console.error("Failed to assign:", err);
      showError("Failed to assign investigator.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectAssignee = (incidentId, staffName) => {
    setPendingAssignments((prev) => ({
      ...prev,
      [incidentId]: staffName,
    }));
  };

  const handleConfirmAssign = async (incidentId) => {
    const selectedStaff = pendingAssignments[incidentId];
    if (!selectedStaff) return;

    try {
      setAssigningIncidentId(incidentId);
      await API.patch(`/incidents/admin/${incidentId}/assign`, {
        assignedTo: selectedStaff,
      });

      setIncidents((prev) =>
        prev.map((inc) =>
          inc._id === incidentId
            ? {
                ...inc,
                assignedTo: selectedStaff,
                status: inc.status === "Pending" ? "In Review" : inc.status,
              }
            : inc
        )
      );

      if (selectedIncident && selectedIncident._id === incidentId) {
        setSelectedIncident((prev) => ({
          ...prev,
          assignedTo: selectedStaff,
          status: prev.status === "Pending" ? "In Review" : prev.status,
        }));
      }

      setPendingAssignments((prev) => {
        const next = { ...prev };
        delete next[incidentId];
        return next;
      });

      showSuccess("Incident assigned successfully!");
      fetchData();
    } catch (err) {
      console.error("Failed to assign:", err);
      showError(err.response?.data?.message || "Failed to assign incident.");
    } finally {
      setAssigningIncidentId(null);
    }
  };
  const handleResolveOutcome = async (e) => {
    e.preventDefault();
    if (!selectedIncident || !outcomeSummary.trim()) return;

    try {
      setActionLoading(true);
      await API.post(`/incidents/admin/${selectedIncident._id}/outcome`, {
        summary: outcomeSummary.trim(),
        actionTaken: outcomeAction.trim(),
      });
      showSuccess("Incident status updated successfully!");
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
      showError("Failed to record outcome.");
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

  const renderIncidentTableCard = (isOverview = false) => {
    const displayedIncidents = isOverview ? incidents.slice(0, 5) : incidents;

    return (
      <div className="dashboard-card shadow-sm mt-4" style={{ width: "100%" }}>
        <div
          className="card-header"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}
        >
          <div>
            <h3 style={{ margin: "0 0 4px 0", fontSize: "18px" }}>
              {isOverview ? "Campus Incident Feed" : "Campus Incident Management"}
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
              {isOverview
                ? "Recent campus incident reports and quick triage."
                : "Full incident log, priority triage, assignments, and resolution management."}
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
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

        <div className="table-responsive">
          {loading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
              Loading campus incident reports...
            </div>
          ) : displayedIncidents.length === 0 ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
              No reports found matching your criteria.
            </div>
          ) : (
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
                {displayedIncidents.map((incident) => {
                  const d = new Date(incident.createdAt);
                  const currentAssigned =
                    incident.assignedTo &&
                    incident.assignedTo !== "Not Assigned" &&
                    incident.assignedTo !== "Unassigned"
                      ? incident.assignedTo
                      : "";
                  const selectedVal =
                    pendingAssignments[incident._id] !== undefined
                      ? pendingAssignments[incident._id]
                      : currentAssigned;
                  const hasPendingChange =
                    pendingAssignments[incident._id] !== undefined &&
                    pendingAssignments[incident._id] !== currentAssigned &&
                    pendingAssignments[incident._id] !== "";

                  return (
                    <tr key={incident._id || incident.referenceId}>
                      <td>
                        <span className="badge-ref">{incident.referenceId}</span>
                      </td>
                      <td>
                        <strong>{incident.category}</strong>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background:
                              incident.priority === "Critical" || incident.priority === "High"
                                ? "#fee2e2"
                                : "#e0e7ff",
                            color:
                              incident.priority === "Critical" || incident.priority === "High"
                                ? "#dc2626"
                                : "#3730a3",
                          }}
                        >
                          {incident.priority || "Medium"}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "13px",
                            color: incident.isAnonymous ? "#ea580c" : "#1e293b",
                            fontWeight: incident.isAnonymous ? "600" : "normal",
                          }}
                        >
                          {incident.isAnonymous
                            ? "🔒 Anonymous"
                            : incident.submittedBy || incident.reporterName || "Student"}
                        </span>
                      </td>
                      <td>{d.toLocaleDateString()}</td>
                      <td>
                        {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusColor(incident.status)}`}>
                          {normalizeStatus(incident.status)}
                        </span>
                      </td>

                      {/* ── Assign To Column with grey null placeholder, staff options & OK button ── */}
                      <td>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <select
                            value={selectedVal}
                            onChange={(e) => handleSelectAssignee(incident._id, e.target.value)}
                            style={{
                              padding: "5px 10px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              background: "#fff",
                              fontSize: "0.82rem",
                              color: selectedVal ? "#1e293b" : "#94a3b8",
                              fontWeight: selectedVal ? 500 : 400,
                              cursor: "pointer",
                              outline: "none",
                              minWidth: "155px",
                              maxWidth: "185px",
                            }}
                          >
                            <option value="" style={{ color: "#94a3b8" }}>
                              Assign to...
                            </option>
                            {staffOptions.map((staffName) => (
                              <option key={staffName} value={staffName} style={{ color: "#1e293b" }}>
                                {staffName}
                              </option>
                            ))}
                          </select>

                          {hasPendingChange && (
                            <button
                              type="button"
                              onClick={() => handleConfirmAssign(incident._id)}
                              disabled={assigningIncidentId === incident._id}
                              style={{
                                padding: "5px 10px",
                                background: "#16a34a",
                                color: "#fff",
                                border: "none",
                                borderRadius: "5px",
                                fontSize: "0.8rem",
                                fontWeight: 700,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "3px",
                                boxShadow: "0 1px 2px rgba(0,0,0,0.12)",
                                whiteSpace: "nowrap",
                              }}
                              title="Click OK to assign"
                            >
                              {assigningIncidentId === incident._id ? "..." : "OK"}
                            </button>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="incident-actions-cell">
                          <button
                            className="btn-action"
                            onClick={() => setSelectedIncident(incident)}
                            title="Preview Incident"
                          >
                            Preview
                          </button>

                          <StatusDropdown
                            value={normalizeStatus(incident.status)}
                            options={["Pending", "In Review", "Resolved"]}
                            onChange={(newStatus) => handleUpdateStatus(incident._id, newStatus)}
                            className="table-action-status"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {isOverview && incidents.length > 5 && (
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
    );
  };

  return (
    <div className={`app-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
      <Sidebar
        role="admin"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === "staff-mgmt" || tab === "student-mgmt") {
            fetchUsers();
          }
        }}
        staffCount={staffCount}
        studentCount={studentCount}
      />

      <div className="main-area">
        <DashboardNavbar
          title={
            activeTab === "incidents"
              ? "Incident Management"
              : activeTab === "staff-mgmt"
              ? "Staff Management"
              : activeTab === "student-mgmt"
              ? "Student Management"
              : activeTab === "awareness"
              ? "Awareness Hub"
              : "Admin Dashboard"
          }
          subtitle={
            activeTab === "incidents"
              ? "Review, triage, and resolve campus incident reports"
              : activeTab === "staff-mgmt"
              ? ""
              : activeTab === "student-mgmt"
              ? ""
              : activeTab === "awareness"
              ? "Campus safety guidelines, prevention resources & emergency helplines"
              : "Monitor and manage all incident reports across campus"
          }
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={sidebarOpen}
        />

        <main className="page-content">

          {(activeTab === "staff-mgmt" || activeTab === "student-mgmt") ? (
            /* ── User Management Section (Staff & Student with Live Counts) ── */
            <div className="glass-mgmt-container">
              {userActionErr && (
                <div className="auth-error-banner" style={{ marginBottom: "1rem" }}>
                  ⚠️ {userActionErr}
                </div>
              )}

              {/* ── Top KPI Stat Cards for Particular Page ── */}
              <div className="stat-cards-grid" style={{ marginBottom: "20px" }}>
                {activeTab === "staff-mgmt" ? (
                  <>
                    <div className="stat-card">
                      <div className="stat-icon-wrapper purple">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      </div>
                      <div className="stat-info">
                        <span className="stat-label">Total Registered Staff</span>
                        <h3 className="stat-value">{staffCount}</h3>
                      </div>
                    </div>

                    <div className="stat-card info">
                      <div className="stat-icon-wrapper blue">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                      </div>
                      <div className="stat-info">
                        <span className="stat-label">Staff Assigned to Incidents</span>
                        <h3 className="stat-value">{activeStaffHandlers}</h3>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="stat-card">
                      <div className="stat-icon-wrapper purple">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                          <path d="M6 12v5c3 3 9 3 12 0v-5" />
                        </svg>
                      </div>
                      <div className="stat-info">
                        <span className="stat-label">Total Registered Students</span>
                        <h3 className="stat-value">{studentCount}</h3>
                      </div>
                    </div>

                    <div className="stat-card warning">
                      <div className="stat-icon-wrapper yellow">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                          <line x1="12" y1="9" x2="12" y2="13" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                      </div>
                      <div className="stat-info">
                        <span className="stat-label">How Many Students Have Reported Incident</span>
                        <h3 className="stat-value">{studentsWithReportsCount}</h3>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User Creation Form */}
              <div className="dashboard-card shadow-sm" style={{ marginBottom: "1.5rem" }}>
                <h4 style={{ margin: "0 0 1rem 0", color: "#1e293b" }}>
                  {activeTab === "staff-mgmt" ? "Register New Staff Member" : "Register New Student"}
                </h4>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const role = activeTab === "staff-mgmt" ? "staff" : "student";
                  setNewUserRole(role);
                  setUserActionErr("");

                  if (!newUserName || !newUserUsername || !newUserEmail || !newUserPassword) {
                    showError("All fields are required.");
                    return;
                  }

                  setActionLoading(true);
                  API.post("/auth/admin/users", {
                    name: newUserName,
                    username: newUserUsername,
                    email: newUserEmail,
                    password: newUserPassword,
                    role: role,
                  })
                    .then((res) => {
                      showSuccess(`New ${role === "staff" ? "staff member" : "student"} registered successfully!`);
                      setNewUserName("");
                      setNewUserUsername("");
                      setNewUserEmail("");
                      setNewUserPassword("");
                      // Immediate count update: optimistically add to userList
                      if (res.data?.user) {
                        setUserList((prev) => [res.data.user, ...prev]);
                      }
                      fetchUsers();
                    })
                    .catch((err) => {
                      console.error("Failed to create user:", err);
                      showError(err.response?.data?.message || "Failed to create user account.");
                    })
                    .finally(() => {
                      setActionLoading(false);
                    });
                }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", marginBottom: "12px" }}>
                    <div>
                      <label style={{ fontSize: "12px", color: "#64748b", display: "block", marginBottom: "4px" }}>Full Name *</label>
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
                  </div>
                  <button type="submit" className="btn-primary" disabled={actionLoading}>
                    {actionLoading ? "Creating..." : activeTab === "staff-mgmt" ? "Create Staff Account" : "Create Student Account"}
                  </button>
                </form>
              </div>

              {/* Filtered Users Table with Search, Counts & View More */}
              <div className="dashboard-card shadow-sm" ref={usersTableRef} id="users-table-section">
                <div className="card-header-flex" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                  <div>
                    <h3 className="card-heading" style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
                      {activeTab === "staff-mgmt" ? "All Registered Staff" : "All Registered Students"}
                    </h3>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#64748b" }}>
                      {activeTab === "staff-mgmt"
                        ? `${staffCount} total registered staff members`
                        : `${studentCount} total registered students`}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <div className="search-input-box" style={{ minWidth: "200px", maxWidth: "260px" }}>
                      <svg className="search-box-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                      <input
                        type="text"
                        placeholder={`Search ${activeTab === "staff-mgmt" ? "staff" : "students"}...`}
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="search-box-input"
                        style={{ height: "36px", fontSize: "12px" }}
                      />
                      {userSearchQuery && (
                        <button
                          type="button"
                          className="search-clear-btn"
                          onClick={() => setUserSearchQuery("")}
                          title="Clear search"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <button className="btn-secondary" onClick={fetchUsers} disabled={userLoading} style={{ height: "36px", padding: "0 14px", fontSize: "12px" }}>
                      {userLoading ? "Refreshing..." : "↻ Refresh"}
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
                        <th style={{ textAlign: "center" }}>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: "center", color: "#64748b", padding: "2.5rem" }}>
                            {userSearchQuery.trim()
                              ? `No registered ${activeTab === "staff-mgmt" ? "staff members" : "students"} match "${userSearchQuery}".`
                              : `No registered ${activeTab === "staff-mgmt" ? "staff members" : "students"} found.`}
                          </td>
                        </tr>
                      ) : (
                        displayedUsers.map((u) => {
                          const uId = u.id || u._id;
                          const isDeleting = deletingUserId === uId;
                          return (
                            <tr key={uId}>
                              <td><strong>{u.name}</strong></td>
                              <td>@{u.username}</td>
                              <td>{u.email}</td>
                              <td>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "2px 8px",
                                    borderRadius: "4px",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                    background: u.role === "admin" ? "#fef3c7" : u.role === "staff" ? "#e0e7ff" : "#f1f5f9",
                                    color: u.role === "admin" ? "#92400e" : u.role === "staff" ? "#3730a3" : "#334155",
                                    textTransform: "capitalize",
                                  }}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A"}</td>
                              <td style={{ textAlign: "center" }}>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u)}
                                  disabled={isDeleting}
                                  style={{
                                    color: "#dc2626",
                                    border: "1px solid #dc2626",
                                    backgroundColor: "#fee2e2",
                                    padding: "5px 14px",
                                    borderRadius: "6px",
                                    fontSize: "12px",
                                    fontWeight: 600,
                                    cursor: isDeleting ? "not-allowed" : "pointer",
                                    opacity: isDeleting ? 0.6 : 1,
                                    transition: "all 0.15s ease",
                                    outline: "none",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!isDeleting) e.currentTarget.style.backgroundColor = "#fecaca";
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!isDeleting) e.currentTarget.style.backgroundColor = "#fee2e2";
                                  }}
                                  title={`Delete ${u.name} from everywhere`}
                                >
                                  {isDeleting ? "Deleting..." : "Delete"}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* View More / Show Less Button if more than 5 users */}
                {(activeTab === "staff-mgmt" ? staffCount : studentCount) > 5 && !userSearchQuery.trim() && (
                  <div style={{ textAlign: "center", padding: "16px 0 8px", borderTop: "1px solid #f1f5f9" }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (!showAllUsers) {
                          setShowAllUsers(true);
                          setTimeout(() => {
                            usersTableRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                          }, 50);
                        } else {
                          setShowAllUsers(false);
                          usersTableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        background: "#2563eb",
                        color: "#ffffff",
                        border: "none",
                        padding: "8px 22px",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                        boxShadow: "0 2px 6px rgba(37, 99, 235, 0.2)",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {!showAllUsers ? (
                        <>
                          <span>View More</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </>
                      ) : (
                        <>
                          <span>Show Less</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="18 15 12 9 6 15" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "awareness" ? (
            /* ── Awareness Hub Section ── */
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
          ) : activeTab === "incidents" ? (
            /* ── VIEW: INCIDENTS ONLY (When clicking Incident Management in sidebar) ── */
            <div style={{ width: "100%" }}>
              {renderIncidentTableCard(false)}
            </div>
          ) : (
            /* ── VIEW: FULL ADMIN DASHBOARD OVERVIEW (activeTab === "dashboard") ── */
            <div>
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

              {/* ── 2 Graphs Side-by-Side (as in Staff Dashboard) ── */}
              <div className="dashboard-graphs-grid">
                {/* Graph 1: Intake vs Cleared / Resolved */}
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
                        <strong>{stats.intakeVsCleared?.intake ?? stats.total} Cases</strong>
                      </div>
                      <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                        <div style={{ width: "100%", height: "100%", background: "#6366f1" }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                        <span>Active In Progress / Review</span>
                        <strong style={{ color: "#ea580c" }}>{stats.intakeVsCleared?.inProgress ?? stats.inReview} Cases</strong>
                      </div>
                      <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: (stats.intakeVsCleared?.intake ?? stats.total) > 0 ? `${((stats.intakeVsCleared?.inProgress ?? stats.inReview) / (stats.intakeVsCleared?.intake ?? stats.total)) * 100}%` : "0%",
                            height: "100%",
                            background: "#f97316",
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                        <span>Resolved & Cleared</span>
                        <strong style={{ color: "#16a34a" }}>{stats.intakeVsCleared?.cleared ?? stats.resolved} Cases</strong>
                      </div>
                      <div style={{ width: "100%", height: "12px", background: "#f1f5f9", borderRadius: "6px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: (stats.intakeVsCleared?.intake ?? stats.total) > 0 ? `${((stats.intakeVsCleared?.cleared ?? stats.resolved) / (stats.intakeVsCleared?.intake ?? stats.total)) * 100}%` : "0%",
                            height: "100%",
                            background: "#22c55e",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Graph 2: Reports by Category */}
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



              {/* Incident Feed below graphs */}
              {renderIncidentTableCard(true)}
            </div>
          )}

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
                  <p><strong>Assigned To:</strong> {selectedIncident.assignedTo && selectedIncident.assignedTo !== "Unassigned" ? selectedIncident.assignedTo : "Not Assigned"}</p>

                  {selectedIncident.attachments && selectedIncident.attachments.length > 0 && (
                    <div style={{ marginTop: "0.8rem", padding: "0.8rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <strong>Attachment:</strong>
                      {selectedIncident.attachments.map((att, index) => {
                        const fileUrl = att.path?.startsWith("http")
                          ? att.path
                          : (att.path ? `${API_ORIGIN}${att.path}` : "#");
                        const isImg =
                          att.mimeType?.startsWith("image/") ||
                          [".png", ".jpg", ".jpeg", ".webp"].some((ext) =>
                            (att.originalName || att.filename || "").toLowerCase().endsWith(ext)
                          );
                        return (
                          <div key={index} style={{ marginTop: "0.4rem" }}>
                            <a
                              href={fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                color: "#2563eb",
                                fontWeight: 500,
                                textDecoration: "none",
                              }}
                            >
                              {isImg ? (
                                <img
                                  src={fileUrl}
                                  alt={att.originalName || "Evidence"}
                                  style={{ width: "22px", height: "22px", objectFit: "cover", borderRadius: "4px" }}
                                />
                              ) : (
                                <span>📎</span>
                              )}
                              <span>{att.originalName || att.filename || `Attachment ${index + 1}`}</span>
                            </a>
                          </div>
                        );
                      })}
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
                    <p style={{ fontWeight: 600, marginBottom: "0.3rem" }}>Assign Staff / Officer:</p>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <select
                        value={assigneeName}
                        onChange={(e) => setAssigneeName(e.target.value)}
                        className="sentra-input"
                        style={{ flex: 1, color: assigneeName ? "#1e293b" : "#94a3b8" }}
                      >
                        <option value="" style={{ color: "#94a3b8" }}>
                          Select Staff / Professor...
                        </option>
                        {staffOptions.map((staffName) => (
                          <option key={staffName} value={staffName} style={{ color: "#1e293b" }}>
                            {staffName}
                          </option>
                        ))}
                      </select>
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
      </main>
    </div>
  </div>
);
}

export default AdminDashboard;
