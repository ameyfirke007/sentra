import { useState, useRef, useEffect } from "react";
import emailjs from "@emailjs/browser";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useToast } from "../context/ToastContext";
import "./Home.css";
import "./Contact.css";

function Contact() {
  const { showSuccess, showError } = useToast();
  const formRef = useRef(null);

  useEffect(() => {
    // If the hash is #emailservice-form or user navigated to contact form, scroll smoothly to the form
    const formElement = document.getElementById("emailservice-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on edit
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;
    if (status === "sending") return; // prevent duplicate submissions

    setStatus("sending");

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("error");
      showError("EmailJS is not configured. Please set the environment variables.");
      return;
    }

    // Support both custom template param styles in EmailJS:
    // Some templates use {{name}}, {{email}}, {{subject}}, {{message}}
    // Others use {{from_name}}, {{from_email}}, {{reply_to}}
    const templateParams = {
      name: formData.name.trim(),
      from_name: formData.name.trim(),
      user_name: formData.name.trim(),
      email: formData.email.trim(),
      from_email: formData.email.trim(),
      user_email: formData.email.trim(),
      reply_to: formData.email.trim(),
      subject: formData.subject.trim(),
      title: formData.subject.trim(),
      message: formData.message.trim(),
    };

    console.log("[EmailJS] Initiating send with Service ID:", serviceId, "Template ID:", templateId);

    try {
      let response;
      if (formRef.current) {
        // emailjs.sendForm ensures all form inputs and hidden fields are mapped directly
        response = await emailjs.sendForm(serviceId, templateId, formRef.current, publicKey);
      } else {
        response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
      }
      console.log("[EmailJS] Sent successfully. Status:", response?.status, response?.text);
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setErrors({});
      showSuccess("Your message has been sent successfully!");
    } catch (err) {
      console.error("[EmailJS] Send error:", err);
      // Fallback: try emailjs.send with dictionary params if sendForm had an issue
      try {
        console.log("[EmailJS] Retrying with direct templateParams object...");
        const fallbackRes = await emailjs.send(serviceId, templateId, templateParams, publicKey);
        console.log("[EmailJS] Fallback success. Status:", fallbackRes?.status, fallbackRes?.text);
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
        setErrors({});
        showSuccess("Your message has been sent successfully!");
        return;
      } catch (fallbackErr) {
        console.error("[EmailJS] Fallback send error:", fallbackErr);
      }

      setStatus("error");
      const errorDetail = err?.text || err?.message || "Failed to send your message. Please try again.";
      showError(`Failed to send message: ${errorDetail}`);
    }
  };

  const isSending = status === "sending";

  return (
    <div className="home-page">
      <Header />

      <main className="section-container contact-page-main">
        {/* ── Page Header ──────────────────────────────────── */}
        <div className="section-header" style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <span className="section-tag">Get in Touch</span>
          <h2>Contact Campus Safety Office</h2>
          <p>
            Have questions about Sentra or need technical support? We&rsquo;re here to help.
            Fill out the form below and our team will get back to you within 24 hours.
          </p>
        </div>

        {/* ── Contact Info Cards ────────────────────────────── */}
        <div className="contact-info-cards">
          <div className="contact-info-card">
            <div className="contact-info-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
              </svg>
            </div>
            <h4>24/7 Safety Line</h4>
            <p>1-800-SENTRA-SAFE</p>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <h4>Email Us</h4>
            <p>support@sentra.edu</p>
          </div>

          <div className="contact-info-card">
            <div className="contact-info-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h4>Office Hours</h4>
            <p>Mon – Fri, 9 AM – 6 PM</p>
          </div>
        </div>

        {/* ── Contact Form Card ────────────────────────────── */}
        <div id="emailservice-form" className="report-card contact-form-card">
          {status === "success" ? (
            <div className="success-banner" style={{ textAlign: "center", padding: "2rem" }}>
              <div className="success-icon" style={{ margin: "0 auto 1rem" }}>✓</div>
              <h3>Message Sent Successfully</h3>
              <p>
                Thank you for reaching out. Our support team will get back to you within
                24 hours.
              </p>
              <button
                className="submit-btn"
                onClick={() => setStatus("idle")}
                style={{ marginTop: "1.5rem" }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="report-form"
              noValidate
            >
              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="contact-name">Full Name <span className="required-star">*</span></label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  required
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                />
                {errors.name && (
                  <span id="contact-name-error" className="field-error" role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Email Address */}
              <div className="form-group">
                <label htmlFor="contact-email">Email Address <span className="required-star">*</span></label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  required
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                />
                {errors.email && (
                  <span id="contact-email-error" className="field-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Subject */}
              <div className="form-group">
                <label htmlFor="contact-subject">Subject <span className="required-star">*</span></label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  required
                  placeholder="Subject of your message"
                  value={formData.subject}
                  onChange={handleChange}
                  aria-invalid={!!errors.subject}
                  aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                />
                {errors.subject && (
                  <span id="contact-subject-error" className="field-error" role="alert">
                    {errors.subject}
                  </span>
                )}
              </div>

              {/* Message */}
              <div className="form-group">
                <label htmlFor="contact-message">Message <span className="required-star">*</span></label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  required
                  placeholder="Describe your inquiry..."
                  value={formData.message}
                  onChange={handleChange}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "contact-message-error" : undefined}
                />
                {errors.message && (
                  <span id="contact-message-error" className="field-error" role="alert">
                    {errors.message}
                  </span>
                )}
              </div>

              {/* Error Banner (on send failure) */}
              {status === "error" && (
                <div className="contact-error-banner" role="alert">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>Something went wrong. Please check your connection and try again.</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="submit-btn contact-submit-btn"
                disabled={isSending}
                aria-busy={isSending}
              >
                {isSending ? (
                  <>
                    <span className="contact-spinner" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    Send Message
                  </>
                )}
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
