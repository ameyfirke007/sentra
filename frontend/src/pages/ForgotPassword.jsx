import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import API from "../services/api";

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 1: Validate Identifier (Gmail / Username)
  const handleProceed = (e) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim()) {
      setError("Please enter your registered Gmail address or username.");
      return;
    }

    if (identifier.includes("@")) {
      const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
      if (!gmailRegex.test(identifier.trim().toLowerCase())) {
        setError("Invalid Email format (must end with @gmail.com).");
        return;
      }
    }

    setStep(2);
  };

  // Step 2: Real backend password reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (!newPassword || newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await API.post("/auth/reset-password", {
        identifier: identifier.trim(),
        newPassword,
        confirmPassword,
      });

      setLoading(false);
      navigate("/login", {
        state: { message: res.data?.message || "Password reset successfully! Please log in." },
      });
    } catch (err) {
      setLoading(false);
      console.error("Password reset error:", err);
      const msg = err.response?.data?.message || "Failed to reset password. Please verify your details.";
      setError(msg);
    }
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={step === 1 ? "Enter your Gmail / Username to begin recovery" : "Set your new account password"}
    >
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

      {step === 1 ? (
        <form className="auth-form" onSubmit={handleProceed} noValidate>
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
                disabled={loading}
                autoFocus
              />
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            Next: Enter New Password
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleResetPassword} noValidate>
          <div className="form-group">
            <label>Account</label>
            <div
              style={{
                padding: "10px 14px",
                background: "#f1f5f9",
                borderRadius: "8px",
                fontSize: "14px",
                color: "#1e293b",
                fontWeight: 600,
                marginBottom: "6px",
              }}
            >
              {identifier}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="newPassword"
                type="password"
                placeholder="Enter new password (min 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="login-button"
              style={{ flex: 1, padding: "10px" }}
              onClick={() => setStep(1)}
              disabled={loading}
            >
              Back
            </button>
            <button
              type="submit"
              className="auth-button"
              style={{ flex: 2, margin: 0 }}
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      )}

      <p className="auth-switch" style={{ marginTop: "1.5rem" }}>
        Remember password? <Link to="/login">Login here</Link>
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

export default ForgotPassword;
