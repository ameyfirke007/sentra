import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.username || !form.email || !form.password || !form.confirmPassword) {
      setError("All fields are required.");
      return;
    }
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(form.email.trim())) {
      setError("Invalid Email");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    
    try {
      const result = await register({
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      });

      setLoading(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      // Registration successful! Redirect to login page
      navigate("/login", { state: { registered: true, registeredEmail: form.email } });
    } catch (err) {
      setLoading(false);
      console.error("Unexpected registration error:", err);
      setError("Registration failed unexpectedly. Please try again.");
    }
  }

  return (
    <AuthLayout title="Create Account" subtitle="Join Sentra — Your Campus Safety Platform">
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
          <label htmlFor="name">Full Name</label>
          <div className="input-wrapper">
            <span className="input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input
              id="name" name="name" type="text"
              placeholder="Enter your full name"
              value={form.name} onChange={handleChange} disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="username">Username</label>
          <div className="input-wrapper">
            <span className="input-icon" style={{ fontSize: "14px" }}>@</span>
            <input
              id="username" name="username" type="text"
              placeholder="Choose a username"
              value={form.username} onChange={handleChange} disabled={loading}
            />
          </div>
        </div>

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
              id="email" name="email" type="email"
              placeholder="Enter your @gmail.com address"
              value={form.email} onChange={handleChange} disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="role">I am a</label>
          <div className="input-wrapper">
            <span className="input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
            <select id="role" name="role" value={form.role} onChange={handleChange} disabled={loading}>
              <option value="student">Student</option>
              <option value="admin">Administrator / Staff</option>
            </select>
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
              id="password" name="password" type="password"
              placeholder="Create a password (min 6 chars)"
              value={form.password} onChange={handleChange} disabled={loading}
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
              id="confirmPassword" name="confirmPassword" type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword} onChange={handleChange} disabled={loading}
            />
          </div>
        </div>

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? "Creating account…" : "Create Account"}
        </button>

      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login">Login here</Link>
      </p>

      <button type="button" className="back-button" onClick={() => navigate(-1)} > 
        ← Back 
      </button>
    </AuthLayout>
  );
}

export default Register;