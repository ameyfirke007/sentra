import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import API from "../services/api";
import "./ReportIncident.css";

function ReportIncident() {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    category: "",
    location: "",
    title: "",
    description: "",
    isAnonymous: false,
    file: null,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({
        ...formData,
        file: e.target.files[0],
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.category || !formData.location || !formData.title || !formData.description) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("category", formData.category);
      data.append("location", formData.location.trim());
      data.append("isAnonymous", formData.isAnonymous);

      if (formData.file) {
        data.append("file", formData.file);
      }

      const res = await API.post("/incidents", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setLoading(false);
      setReferenceId(res.data.referenceId || "SNT-2026-CONFIRMED");
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      console.error("Submission error:", err);
      const message =
        err.response?.data?.message ||
        "Failed to submit incident report. Please try again.";
      setError(message);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setReferenceId("");
    setError("");
    setFormData({
      category: "",
      location: "",
      title: "",
      description: "",
      isAnonymous: false,
      file: null,
    });
  };

  return (
    <div className="home-page">
      <Header />

      <main className="report-incident-container">
        <div className="report-card">
          <div className="report-card-header">
            <div className="header-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="3" width="14" height="18" rx="2" />
                <path d="M9 7h6M9 11h6M9 15h4" />
              </svg>
            </div>
            <div>
              <h2>Report Incident</h2>
              <p>Fill in the details about the incident. Your safety and confidentiality are guaranteed.</p>
            </div>
          </div>

          {error && (
            <div className="auth-error-banner" style={{ margin: "1.5rem", marginBottom: "0.5rem" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {submitted ? (
            <div className="success-banner">
              <div className="success-icon">✓</div>
              <h3>Incident Report Submitted Successfully</h3>
              <p>
                Your unique reference code is <strong>{referenceId}</strong>. You can use this to track real-time progress on your student dashboard.
              </p>
              <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "1.5rem" }}>
                <button className="submit-btn" onClick={handleReset} style={{ background: "#4f46e5" }}>
                  Submit Another Report
                </button>
                <button
                  className="submit-btn"
                  onClick={() => navigate("/student-dashboard")}
                  style={{ background: "#059669" }}
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="report-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="category">Category *</label>
                  <div className="input-with-icon">
                    <span className="icon">📋</span>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="">Select category</option>
                      <option value="Bullying">Bullying & Cyberbullying</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Safety">Campus Safety Hazard</option>
                      <option value="Theft">Vandalism / Theft</option>
                      <option value="Cyberbullying">Cyberbullying</option>
                      <option value="Academic Misconduct">Academic Misconduct</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="location">Location *</label>
                  <div className="input-with-icon">
                    <span className="icon">📍</span>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      placeholder="Enter location (e.g. Science Block Room 204)"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <div className="input-with-icon">
                  <span className="icon">✏️</span>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    placeholder="Enter a short title describing the event"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <div className="input-with-icon textarea-wrapper">
                  <span className="icon textarea-icon">📝</span>
                  <textarea
                    id="description"
                    name="description"
                    rows="4"
                    placeholder="Describe the incident in detail (date, time, individuals involved, evidence)..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  ></textarea>
                </div>
              </div>

              <div className="form-checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="isAnonymous"
                    checked={formData.isAnonymous}
                    onChange={handleChange}
                    disabled={loading}
                  />
                  <span>Submit Anonymously</span>
                </label>
                <span className="info-tooltip" title="Your identity will not be attached to this report">ⓘ</span>
              </div>

              <div className="form-group">
                <label htmlFor="file">Attach File (Optional)</label>
                <input
                  id="file"
                  name="file"
                  type="file"
                  className="file-input"
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Submitting Report..." : "Submit Report"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ReportIncident;
