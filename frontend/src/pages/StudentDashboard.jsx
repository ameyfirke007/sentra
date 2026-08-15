import React from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import "../App.css";
import "./Dashboard.css";

function StudentDashboard() {
  const reports = [
    { id: "SNT-10245", category: "Bullying", status: "Pending", date: "Aug 8, 2026", color: "pending" },
    { id: "SNT-10246", category: "Harassment", status: "In Review", date: "Aug 7, 2026", color: "review" },
    { id: "SNT-10247", category: "Safety", status: "Resolved", date: "Aug 5, 2026", color: "resolved" },
  ];

  return (
    <div className="app-layout">
      <Sidebar role="student" />

      <div className="main-area">
        {/* Navbar */}
        <DashboardNavbar title="Student Dashboard" subtitle="Welcome to Sentra — Your Safety Matters" />


        {/* Content */}
        <main className="page-content">
          {/* Stat Cards Row matching reference image */}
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
                <h3 className="stat-value">3</h3>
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
                <h3 className="stat-value">1</h3>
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
                <h3 className="stat-value">1</h3>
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
                <h3 className="stat-value">1</h3>
              </div>
            </div>
          </div>

          {/* Recent Reports Table */}
          <div className="dashboard-card shadow-sm">
            <div className="card-header">
              <h3>Recent Reports</h3>
              <a href="#view-all" className="link-action">View All</a>
            </div>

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
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td className="fw-semibold">{report.id}</td>
                      <td>{report.category}</td>
                      <td>
                        <span className={`status-badge ${report.color}`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="text-muted">{report.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;
