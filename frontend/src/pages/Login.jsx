import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showSuccess } = useToast();

  // If the user was redirected here from a protected action, reason may be set
  const from = location.state?.from || null;
  const reason = location.state?.reason || null;
  const initialSuccess = location.state?.message || "";

  useEffect(() => {
    if (initialSuccess) {
      showSuccess(initialSuccess);
    }
  }, [initialSuccess, showSuccess]);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter your Gmail / Username and password.");
      return;
    }

    // If identifier looks like an email, validate that it ends with @gmail.com
    if (identifier.includes("@")) {
      const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
      if (!gmailRegex.test(identifier.trim().toLowerCase())) {
        setError("Invalid Email");
        return;
      }
    }

    setLoading(true);

    try {
      const result = await login(identifier.trim(), password);
      setLoading(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      // Redirect according to authenticated role
      const role = result.role || result.user?.role;
      const username = (result.user?.username || identifier || "").toLowerCase().trim();
      const email = (result.user?.email || "").toLowerCase().trim();
      const name = (result.user?.name || "").toLowerCase().trim();

      const staffUsernames = [
        "amit.sharma",
        "priya.deshmukh",
        "rahul.patil",
        "sneha.kulkarni",
        "anjali.mehta",
        "rohan.shah",
        "neha.joshi",
        "karan.singh",
        "pooja.more",
        "sagar.jadhav",
      ];

      // 1. If user is admin or admin.sentra@gmail.com -> Admin Dashboard
      if (
        role === "admin" ||
        username === "admin" ||
        email === "admin.sentra@gmail.com" ||
        identifier.toLowerCase().trim() === "admin" ||
        identifier.toLowerCase().trim() === "admin.sentra@gmail.com"
      ) {
        navigate("/admin-dashboard", { replace: true });
      }
      // 2. If user is prof or staff -> Staff Dashboard
      else if (
        role === "staff" ||
        staffUsernames.includes(username) ||
        staffUsernames.includes(identifier.toLowerCase().trim()) ||
        name.includes("prof") ||
        username.includes("prof") ||
        email.includes("prof") ||
        identifier.toLowerCase().trim().includes("prof")
      ) {
        navigate("/staff-dashboard", { replace: true });
      }
      // 3. Otherwise student (preserve from if filing a report etc.)
      else if (from && from !== "/login" && !from.includes("dashboard")) {
        navigate(from, { replace: true });
      } else {
        navigate("/student-dashboard", { replace: true });
      }
    } catch {
      setLoading(false);
      setError("An unexpected error occurred. Please try again.");
    }
  }

  return (
    <AuthLayout title="Login" subtitle="Access your Sentra dashboard">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {/* Notice when redirected from a protected action */}
        {reason === "report" && !error && (
          <div className="auth-notice-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Please log in to submit an incident report.
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="auth-error-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="identifier">Gmail / Username</label>
          <div className="input-wrapper">
            <span className="input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input
              id="identifier"
              type="text"
              placeholder="Enter your Gmail address or username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="input-wrapper">
            <span className="input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div style={{ textAlign: "right", marginTop: "8px" }}>
          <Link to="/forgot-password" className="forgot-link">
            Forgot Password?
          </Link>
        </div>
      </form>

      <div className="auth-divider">
        <span>OR</span>
      </div>

      <p className="auth-switch">
        Don't have an account? <Link to="/register">Register here</Link>
      </p>

      <div style={{ textAlign: "center", marginTop: "1rem" }}>
        <Link
          to="/"
          className="back-to-home-link"
          style={{
            color: "#64748b",
            fontSize: "14px",
            fontWeight: 600,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            transition: "color 0.2s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#2563eb")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
        >
          ← Back to Home
        </Link>
      </div>
    </AuthLayout>
  );
}

export default Login;
