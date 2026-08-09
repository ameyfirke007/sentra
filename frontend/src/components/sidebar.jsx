function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L20 5V11C20 16.5 16.5 20 12 22C7.5 20 4 16.5 4 11V5L12 2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 12L10.8 14.3L15.5 9.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <span>Sentra</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">

        <a href="/dashboard" className="nav-item active">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M3 10.5L12 3L21 10.5V21H14.5V14H9.5V21H3V10.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>Dashboard</span>
        </a>

        <a href="/report-incident" className="nav-item">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <rect
                x="5"
                y="3"
                width="14"
                height="18"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="12"
                cy="9"
                r="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M9 16H15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>Report Incident</span>
        </a>

        <a href="/track-reports" className="nav-item">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <rect
                x="5"
                y="3"
                width="14"
                height="18"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M9 8H15M9 12H15M9 16H13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>My Reports</span>
        </a>

        <a href="/awareness" className="nav-item">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M4 5.5C4 4.67 4.67 4 5.5 4H10C11.1 4 12 4.9 12 6V20C12 18.9 11.1 18 10 18H5.5C4.67 18 4 17.33 4 16.5V5.5Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M20 5.5C20 4.67 19.33 4 18.5 4H14C12.9 4 12 4.9 12 6V20C12 18.9 12.9 18 14 18H18.5C19.33 18 20 17.33 20 16.5V5.5Z"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </span>
          <span>Awareness Hub</span>
        </a>

        <a href="/profile" className="nav-item">
          <span className="nav-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="8"
                r="4"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M4 21C4.8 16.8 7.4 14 12 14C16.6 14 19.2 16.8 20 21"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>Profile</span>
        </a>

      </nav>
    </aside>
  );
}

export default Sidebar;