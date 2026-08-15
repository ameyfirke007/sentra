import React from "react";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import "../App.css";
import "./Dashboard.css";

function AdminDashboard() {
  const reports = [
    { id: "SNT-10245", category: "Bullying", status: "Pending", submittedBy: "Student", date: "Aug 8, 2026", color: "pending" },
    { id: "SNT-10246", category: "Harassment", status: "In Review", submittedBy: "Staff", date: "Aug 7, 2026", color: "review" },
    { id: "SNT-10247", category: "Safety", status: "Resolved", submittedBy: "Student", date: "Aug 5, 2026", color: "resolved" },
    { id: "SNT-10248", category: "Vandalism", status: "Pending", submittedBy: "Student", date: "Aug 4, 2026", color: "pending" },
  ];

  return (
    <div className="app-layout">
      <Sidebar role="admin" />

      <div className="main-area">
        {/* Navbar */}
        <DashboardNavbar title="Admin Dashboard" subtitle="Monitor and manage all incident reports across campus" />


        {/* Content */}
        <main className="page-content">
          <div className="admin-grid-layout">
            {/* Left Side: Stats & Reports */}
            <div className="admin-left-col">
              {/* Stat Cards Row matching reference image */}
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
                    <h3 className="stat-value">12</h3>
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
                    <h3 className="stat-value">3</h3>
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
                    <h3 className="stat-value">4</h3>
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
                    <h3 className="stat-value">5</h3>
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="dashboard-card shadow-sm mt-4">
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
                        <th>Submitted By</th>
                        <th>Date</th>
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
                          <td>{report.submittedBy}</td>
                          <td className="text-muted">{report.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Side: Reports by Category Chart Mockup */}
            <div className="admin-right-col">
              <div className="dashboard-card chart-card">
                <h3>Reports by Category</h3>
                
                <div className="pie-chart-container">
                  <div className="pie-chart-graphic">
                    {/* SVG Pie Chart graphic matching reference image colors */}
                    <svg viewBox="0 0 100 100" className="pie-svg">
                      <path d="M 50 50 L 50 0 A 50 50 0 0 1 97.5 34.5 Z" fill="#ef4444" /> {/* Bullying - 30% */}
                      <path d="M 50 50 L 97.5 34.5 A 50 50 0 0 1 65.4 97.5 Z" fill="#3b82f6" /> {/* Harassment - 25% */}
                      <path d="M 50 50 L 65.4 97.5 A 50 50 0 0 1 14.6 85.4 Z" fill="#10b981" /> {/* Safety - 20% */}
                      <path d="M 50 50 L 14.6 85.4 A 50 50 0 0 1 50 0 Z" fill="#8b5cf6" /> {/* Others - 25% */}
                    </svg>
                  </div>

                  <ul className="chart-legend">
                    <li><span className="legend-dot red"></span> Bullying — 30%</li>
                    <li><span className="legend-dot blue"></span> Harassment — 25%</li>
                    <li><span className="legend-dot green"></span> Safety — 20%</li>
                    <li><span className="legend-dot purple"></span> Others — 25%</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
