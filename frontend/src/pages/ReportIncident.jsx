import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import API from "../services/api";
import "./ReportIncident.css";

function ReportIncident() {
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    category: "",
    priority: "Medium",
    location: "",
    incidentDate: new Date().toISOString().split("T")[0],
    type: "Security",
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

    if (!formData.category || !formData.location || !formData.description) {
      setError("Please fill in all required fields: Category, Location, and Description.");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append("category", formData.category);
      data.append("priority", formData.priority);
      data.append("location", formData.location.trim());
      data.append("incidentDate", formData.incidentDate);
      data.append("type", formData.type);
      data.append("title", formData.title.trim() || `${formData.category} Incident at ${formData.location.trim()}`);
      data.append("description", formData.description.trim());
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
      setReferenceId(res.data.referenceId || "SNT-CONFIRMED");
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      console.error("Submission error:", err);
      const message =
        err.response?.data?.message ||
        "Failed to submit incident report. Please check your connection and try again.";
      setError(message);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setReferenceId("");
    setError("");
    setFormData({
      category: "",
      priority: "Medium",
      location: "",
      incidentDate: new Date().toISOString().split("T")[0],
      type: "Security",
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
              <h2>Report an Incident</h2>
              <p>Submit your report confidentially to campus safety authorities.</p>
            </div>
          </div>

          {submitted ? (
            <div className="submission-success">
              <div className="success-badge-icon">✓</div>
              <h3>Incident Submitted Successfully</h3>
              <p>Your incident report has been securely registered with campus authorities.</p>
              
              <div className="reference-box">
                <span className="ref-label">Your Unique Reference ID</span>
                <strong className="ref-code">{referenceId}</strong>
                <p className="ref-note">Please save this reference ID to track the real-time status of your investigation.</p>
              </div>

              <div className="success-actions">
                <Link to="/track" className="submit-btn" style={{ textDecoration: "none", textAlign: "center" }}>
                  Track Status
                </Link>
                <button type="button" onClick={handleReset} className="reset-btn">
                  Submit Another Report
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="report-form" noValidate>
              {error && (
                <div className="auth-error-banner" style={{ margin: "0 0 1rem 0" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}

              {/* 1. Incident Category */}
              <div className="form-group">
                <label htmlFor="category">Incident Category *</label>
                <div className="input-with-icon">
                  <span className="icon">🏷️</span>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  >
                    <option value="">Select a category</option>
                    <option value="Bullying">Bullying</option>
                    <option value="Harassment">Harassment</option>
                    <option value="Safety">Safety Hazard</option>
                    <option value="Theft">Theft / Property Damage</option>
                    <option value="Cyberbullying">Cyberbullying</option>
                    <option value="Academic Misconduct">Academic Misconduct</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              </div>

              {/* 2. Priority Level & Incident Type Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label htmlFor="priority">Priority Level *</label>
                  <div className="input-with-icon">
                    <span className="icon">⚡</span>
                    <select
                      id="priority"
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="type">Incident Type *</label>
                  <div className="input-with-icon">
                    <span className="icon">🛡️</span>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="Security">Security</option>
                      <option value="Academic">Academic</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Behavioral">Behavioral</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Location of Occurrence */}
              <div className="form-group">
                <label htmlFor="location">Location of Occurrence *</label>
                <div className="input-with-icon">
                  <span className="icon">📍</span>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    placeholder="e.g. Science Block 2nd Floor, Central Library, Cafeteria"
                    value={formData.location}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* 4. Date of Incident & Title Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label htmlFor="incidentDate">Date of Incident *</label>
                  <div className="input-with-icon">
                    <span className="icon">📅</span>
                    <input
                      type="date"
                      id="incidentDate"
                      name="incidentDate"
                      value={formData.incidentDate}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="title">Incident Title (Optional)</label>
                  <div className="input-with-icon">
                    <span className="icon">📌</span>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      placeholder="Brief headline of what happened"
                      value={formData.title}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* 5. Incident Description */}
              <div className="form-group">
                <label htmlFor="description">Incident Description *</label>
                <div className="input-with-icon textarea-wrapper">
                  <span className="icon textarea-icon">📝</span>
                  <textarea
                    id="description"
                    name="description"
                    rows="4"
                    placeholder="Describe the incident in detail (date, time, individuals involved, what happened)..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  ></textarea>
                </div>
              </div>

              {/* 6. Anonymous Toggle */}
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
                <span className="info-tooltip" title="Your personal identity will be stripped from staff/admin views">ⓘ</span>
              </div>

              {/* 7. Optional Media/File Upload */}
              <div className="form-group">
                <label htmlFor="file">Optional Media / Evidence Upload (Images or PDF, max 10MB)</label>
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
                  {loading ? "Submitting Report..." : "Submit Incident Report"}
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
