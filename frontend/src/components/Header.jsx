import Logo from "./Logo";

function Header() {
  return (
    <header className="home-header">
      <Logo showSubtitle />

      <nav className="home-nav">
        <a href="/" className="active">
          Home
        </a>

        <a href="/about">
          About
        </a>

        <a href="/awareness">
          Awareness Hub
        </a>

        <a href="/contact">
          Contact
        </a>
      </nav>

      <div className="header-actions">
        <a href="/login" className="login-button">
          Login
        </a>

        <a href="/register" className="register-button">
          Register
        </a>
      </div>
    </header>
  );
}

export default Header;