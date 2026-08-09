import Logo from "./Logo";
import "./Auth.css";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">

      {/* Left side */}
      <section className="auth-left">
        <Logo />

        <p className="auth-tagline">
          Secure <span>•</span> Transparent <span>•</span> Responsive
        </p>

        <div className="auth-illustration">
          <img
            src="/auth-illustration.png"
            alt="Sentra security illustration"
          />
        </div>
      </section>

      {/* Right side */}
      <section className="auth-right">

        <div className="auth-form-container">

          <h1>{title}</h1>

          <p className="auth-subtitle">
            {subtitle}
          </p>

          {children}

        </div>

      </section>

    </div>
  );
}

export default AuthLayout;