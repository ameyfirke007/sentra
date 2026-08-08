function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>SENTRA</h2>
        <span>Incident Reporting System</span>
      </div>

      <nav className="sidebar-nav">
        <a href="/dashboard" className="nav-item active">
          Dashboard
        </a>

        <a href="/report-incident" className="nav-item">
          Report Incident
        </a>

        <a href="/track-reports" className="nav-item">
          Track Reports
        </a>

        <a href="/awareness" className="nav-item">
          Awareness Hub
        </a>
      </nav>

      <div className="sidebar-bottom">
        <a href="/profile" className="nav-item">
          Profile
        </a>

        <a href="/settings" className="nav-item">
          Settings
        </a>

        <button className="logout-button">
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;