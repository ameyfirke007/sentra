function Navbar() {
  return (
    <header className="navbar">
      <div>
        <h1>Dashboard</h1>
        <p>Welcome back</p>
      </div>

      <div className="navbar-right">
        <button className="notification-button">
          Notifications
        </button>

        <div className="user-info">
          <div className="user-avatar">
            U
          </div>

          <div>
            <strong>User</strong>
            <span>Student</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;