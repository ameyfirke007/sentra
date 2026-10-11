import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import API from "../services/api";
import EvidenceUpload from "../components/EvidenceUpload";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./ReportIncident.css";

function ReportIncident() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isStaffOrAdmin = user && (user.role === "staff" || user.role === "admin");

  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [evidenceFiles, setEvidenceFiles] = useState([]);

  const [formData, setFormData] = useState({
    category: "",
    priority: "Medium",
    location: "",
    incidentDate: new Date().toISOString().split("T")[0],
    type: "Security",
    title: "",
    description: "",
    isAnonymous: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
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

      if (evidenceFiles && evidenceFiles.length > 0) {
        const cleanList = evidenceFiles.map((f) => ({
          url: f.url,
          filename: f.filename || f.public_id || f.name,
          original_name: f.original_name || f.name || "Evidence File",
          size: f.size || 0,
          mime_type: f.mime_type || f.type || "image/jpeg",
        }));
        data.append("evidenceList", JSON.stringify(cleanList));
      }

      const res = await API.post("/incidents", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setLoading(false);
      setReferenceId(res.data.referenceId || "SNT-CONFIRMED");
      setSubmitted(true);
      showSuccess("Incident reported successfully!");
    } catch (err) {
      setLoading(false);
      console.error("Submission error:", err);
      const message =
        err.response?.data?.message ||
        "Failed to submit incident report. Please check your connection and try again.";
      setError(message);
      showError(message);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setReferenceId("");
    setError("");
    setEvidenceFiles([]);
    setFormData({
      category: "",
      priority: "Medium",
      location: "",
      incidentDate: new Date().toISOString().split("T")[0],
      type: "Security",
      title: "",
      description: "",
      isAnonymous: false,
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
              <h2>{isStaffOrAdmin ? "Report an Incident" : "📝 Report an Incident"}</h2>
              <p>{isStaffOrAdmin ? "Submit your report confidentially to campus safety authorities." : "🔒 Submit your report confidentially to campus safety authorities."}</p>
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
                <label htmlFor="category">{isStaffOrAdmin ? "Incident Category *" : "🏷️ Incident Category *"}</label>
                <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                  {!isStaffOrAdmin && <span className="icon">🏷️</span>}
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  >
                    <option value="">Select a category</option>
                    <option value="Bullying">{isStaffOrAdmin ? "Bullying" : "🚫 Bullying"}</option>
                    <option value="Harassment">{isStaffOrAdmin ? "Harassment" : "⚠️ Harassment"}</option>
                    <option value="Safety">{isStaffOrAdmin ? "Safety Hazard" : "🚨 Safety Hazard"}</option>
                    <option value="Theft">{isStaffOrAdmin ? "Theft / Property Damage" : "📦 Theft / Property Damage"}</option>
                    <option value="Cyberbullying">{isStaffOrAdmin ? "Cyberbullying" : "💻 Cyberbullying"}</option>
                    <option value="Academic Misconduct">{isStaffOrAdmin ? "Academic Misconduct" : "📚 Academic Misconduct"}</option>
                    <option value="Others">{isStaffOrAdmin ? "Others" : "❓ Others"}</option>
                  </select>
                </div>
              </div>

              {/* 2. Priority Level & Incident Type Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label htmlFor="priority">{isStaffOrAdmin ? "Priority Level *" : "⚡ Priority Level *"}</label>
                  <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                    {!isStaffOrAdmin && <span className="icon">⚡</span>}
                    <select
                      id="priority"
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="Low">{isStaffOrAdmin ? "Low" : "🟢 Low"}</option>
                      <option value="Medium">{isStaffOrAdmin ? "Medium" : "🟡 Medium"}</option>
                      <option value="High">{isStaffOrAdmin ? "High" : "🟠 High"}</option>
                      <option value="Critical">{isStaffOrAdmin ? "Critical" : "🔴 Critical"}</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="type">{isStaffOrAdmin ? "Incident Type *" : "🛡️ Incident Type *"}</label>
                  <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                    {!isStaffOrAdmin && <span className="icon">🛡️</span>}
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      disabled={loading}
                    >
                      <option value="Security">{isStaffOrAdmin ? "Security" : "🛡️ Security"}</option>
                      <option value="Academic">{isStaffOrAdmin ? "Academic" : "🎓 Academic"}</option>
                      <option value="Infrastructure">{isStaffOrAdmin ? "Infrastructure" : "🏢 Infrastructure"}</option>
                      <option value="Behavioral">{isStaffOrAdmin ? "Behavioral" : "⚠️ Behavioral"}</option>
                      <option value="Harassment">{isStaffOrAdmin ? "Harassment" : "🚫 Harassment"}</option>
                      <option value="Other">{isStaffOrAdmin ? "Other" : "📦 Other"}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Location of Occurrence */}
              <div className="form-group">
                <label htmlFor="location">{isStaffOrAdmin ? "Location of Occurrence *" : "📍 Location of Occurrence *"}</label>
                <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                  {!isStaffOrAdmin && <span className="icon">📍</span>}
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
                  <label htmlFor="incidentDate">{isStaffOrAdmin ? "Date of Incident *" : "📅 Date of Incident *"}</label>
                  <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                    {!isStaffOrAdmin && <span className="icon">📅</span>}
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
                  <label htmlFor="title">{isStaffOrAdmin ? "Incident Title (Optional)" : "📌 Incident Title (Optional)"}</label>
                  <div className={isStaffOrAdmin ? "input-with-icon clean-input" : "input-with-icon"}>
                    {!isStaffOrAdmin && <span className="icon">📌</span>}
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
                <label htmlFor="description">{isStaffOrAdmin ? "Incident Description *" : "📝 Incident Description *"}</label>
                <div className={isStaffOrAdmin ? "input-with-icon textarea-wrapper clean-input" : "input-with-icon textarea-wrapper"}>
                  {!isStaffOrAdmin && <span className="icon textarea-icon">📝</span>}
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
                  <span>{isStaffOrAdmin ? "Submit Anonymously" : "🔒 Submit Anonymously"}</span>
                </label>
                <span className="info-tooltip" title="Your personal identity will be stripped from staff/admin views">ⓘ</span>
              </div>

              {/* 7. Media / Evidence Upload */}
              <EvidenceUpload
                files={evidenceFiles}
                setFiles={setEvidenceFiles}
                disabled={loading}
              />

              <div className="form-actions">
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading
                    ? "Submitting Report..."
                    : isStaffOrAdmin
                    ? "Submit Incident Report"
                    : "🚀 Submit Incident Report"}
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
