import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./ReportIncident.css";

function ReportIncident() {
  const [submitted, setSubmitted] = useState(false);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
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

          {submitted ? (
            <div className="success-banner">
              <div className="success-icon">✓</div>
              <h3>Incident Report Submitted Successfully</h3>
              <p>Your unique reference code is <strong>SNT-10248</strong>. You can use this to track real-time progress on your student dashboard.</p>
              <button className="submit-btn" onClick={() => setSubmitted(false)}>
                Submit Another Report
              </button>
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
                    >
                      <option value="">Select category</option>
                      <option value="Bullying">Bullying & Cyberbullying</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Safety">Campus Safety Hazard</option>
                      <option value="Theft">Vandalism / Theft</option>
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
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  Submit Report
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
