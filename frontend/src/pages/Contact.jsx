import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useToast } from "../context/ToastContext";
import "./Home.css";

function Contact() {
  const { showSuccess } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    showSuccess("Message sent successfully!");
  };

  return (
    <div className="home-page">
      <Header />

      <main className="section-container" style={{ padding: "4rem 2rem", maxWidth: "900px", margin: "0 auto" }}>
        <div className="section-header" style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <span className="section-tag">Get in Touch</span>
          <h2>Contact Campus Safety Office</h2>
          <p>Have questions about Sentra or need technical support? Send us a message below.</p>
        </div>

        <div className="report-card" style={{ maxWidth: "700px", margin: "0 auto", padding: "2rem" }}>
          {submitted ? (
            <div className="success-banner" style={{ textAlign: "center", padding: "2rem" }}>
              <div className="success-icon" style={{ margin: "0 auto 1rem" }}>✓</div>
              <h3>Message Sent Successfully</h3>
              <p>Thank you for reaching out. Our support team will get back to you within 24 hours.</p>
              <button
                className="submit-btn"
                onClick={() => setSubmitted(false)}
                style={{ marginTop: "1.5rem", background: "#4f46e5" }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="report-form">
              <div className="form-group">
                <label>Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                />
              </div>

              <div className="form-group">
                <label>Subject *</label>
                <input
                  type="text"
                  required
                  placeholder="Subject of your query"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                />
              </div>

              <div className="form-group">
                <label>Message *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Describe your inquiry..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{ width: "100%", padding: "0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                ></textarea>
              </div>

              <button type="submit" className="submit-btn" style={{ width: "100%", padding: "0.8rem", background: "#4f46e5" }}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;
