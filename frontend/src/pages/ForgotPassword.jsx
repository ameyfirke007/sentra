import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your registered Gmail address.");
      return;
    }

    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email.trim())) {
      setError("Invalid Email format (must end with @gmail.com).");
      return;
    }

    setLoading(true);

    // Simulate API reset link request
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 800);
  }

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your email to receive recovery instructions">
      {submitted ? (
        <div className="auth-success-banner" style={{ flexDirection: "column", alignItems: "flex-start", gap: "10px", padding: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <strong style={{ fontSize: "14px" }}>Password Reset Instructions Sent</strong>
          </div>
          <p style={{ margin: 0, fontSize: "13px", color: "#166534", lineHeight: 1.4 }}>
            If an account exists for <strong>{email}</strong>, you will receive password reset instructions shortly. Please check your inbox and spam folder.
          </p>
          <Link to="/login" className="auth-button" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", marginTop: "10px" }}>
            Back to Login
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
            <label htmlFor="email">Gmail Address</label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </span>
              <input
                id="email"
                type="email"
                placeholder="Enter your @gmail.com address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={loading}
              />
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>

          <p className="auth-switch">
            Remembered your password? <Link to="/login">Login here</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

export default ForgotPassword;
