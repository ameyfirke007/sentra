import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./Home.css";

function About() {
  return (
    <div className="home-page">
      <Header />

      <main className="section-container" style={{ padding: "4rem 2rem", maxWidth: "1100px", margin: "0 auto" }}>
        <div className="section-header" style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="section-tag">About Sentra</span>
          <h2>Empowering Safer Educational Environments</h2>
          <p>
            Sentra is a next-generation campus incident reporting and management system designed to provide confidentiality, real-time response, and institutional accountability.
          </p>
        </div>

        <div className="workflow-grid" style={{ marginBottom: "4rem" }}>
          <div className="step-card">
            <div className="step-number">🔒</div>
            <h4>Confidentiality First</h4>
            <p>Built with 100% anonymous submission options and end-to-end data protection for reporters.</p>
          </div>

          <div className="step-card">
            <div className="step-number">⚡</div>
            <h4>Rapid Triage</h4>
            <p>Automated alerts and instant administrator assignment reduce campus incident resolution times.</p>
          </div>

          <div className="step-card">
            <div className="step-number">📊</div>
            <h4>Transparent Tracking</h4>
            <p>Every submitted report receives a unique tracking code for full lifecycle transparency.</p>
          </div>
        </div>

        <div style={{ background: "#f8fafc", padding: "2.5rem", borderRadius: "12px", border: "1px solid #e2e8f0", textAlign: "center" }}>
          <h3 style={{ color: "#1e293b", marginBottom: "1rem" }}>Have Questions or Need Assistance?</h3>
          <p style={{ color: "#64748b", maxWidth: "600px", margin: "0 auto 1.5rem" }}>
            Reach out to our campus safety integration team or visit the Awareness Hub for guides and policies.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/contact" className="hero-primary" style={{ textDecoration: "none" }}>Contact Support</Link>
            <Link to="/awareness" className="hero-secondary" style={{ textDecoration: "none" }}>Visit Awareness Hub</Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default About;
