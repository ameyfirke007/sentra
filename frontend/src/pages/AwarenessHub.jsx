import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import { useAuth } from "../context/AuthContext";
import "./AwarenessHub.css";

function AwarenessHub() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");

  const helplines = [
    { title: "Campus Security Emergency", phone: "1-800-555-0199", availability: "24/7 Available" },
    { title: "Student Counseling & Mental Health", phone: "1-800-555-0144", availability: "Mon-Fri 8AM - 8PM" },
    { title: "Anti-Ragging Helpline", phone: "1800-180-5522", availability: "Toll Free 24/7" },
    { title: "Medical Emergency Unit", phone: "1-800-555-0112", availability: "24/7 On Campus" },
  ];

  const policies = [
    { title: "Policy on Prevention of Bullying", category: "Conduct", updated: "Jan 2026" },
    { title: "Sexual Harassment Guidelines (POSH)", category: "Legal & Safety", updated: "Mar 2026" },
    { title: "Campus Cybersecurity & Data Privacy", category: "IT Policy", updated: "Feb 2026" },
    { title: "Hostel & Resident Safety Regulations", category: "Campus Rules", updated: "Apr 2026" },
  ];

  const content = (
    <main className="awareness-container" style={user ? { paddingTop: "24px" } : {}}>
      {/* Banner with Navigation Tabs */}
      <div className="awareness-header-card">
        <div className="awareness-title-area">
          <span className="awareness-badge">Awareness Hub</span>
          <h1>Stay Informed. Stay Safe.</h1>
          <p>Access important information and resources to build a safer campus.</p>
        </div>

        <div className="awareness-tabs">
          {["Home", "Policies", "Safety Tips", "Helplines"].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Feature Action Cards */}
      <div className="awareness-grid-4">
        <div className="awareness-card" onClick={() => setActiveTab("Policies")}>
          <div className="card-icon blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div>
            <h3>Campus Policies</h3>
            <p>Know your rights and responsibilities</p>
          </div>
        </div>

        <div className="awareness-card" onClick={() => setActiveTab("Helplines")}>
          <div className="card-icon purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </div>
          <div>
            <h3>Helpline Information</h3>
            <p>Get help when you need it</p>
          </div>
        </div>

        <div className="awareness-card" onClick={() => setActiveTab("Safety Tips")}>
          <div className="card-icon green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <h3>Safety Tips</h3>
            <p>Stay safe, stay aware</p>
          </div>
        </div>

        <div className="awareness-card" onClick={() => setActiveTab("Home")}>
          <div className="card-icon orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <h3>Prevention Materials</h3>
            <p>Learn how to prevent incidents</p>
          </div>
        </div>
      </div>

      {/* Tab Detailed Content */}
      <div className="awareness-content-box">
        {activeTab === "Helplines" && (
          <div className="helplines-section">
            <h2>Emergency Helpline Contacts</h2>
            <div className="helpline-grid">
              {helplines.map((item, idx) => (
                <div className="helpline-card" key={idx}>
                  <h4>{item.title}</h4>
                  <p className="phone-number">{item.phone}</p>
                  <span className="availability">{item.availability}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Policies" && (
          <div className="policies-section">
            <h2>Official Institutional Policies</h2>
            <div className="policies-list">
              {policies.map((pol, idx) => (
                <div className="policy-item" key={idx}>
                  <div>
                    <h4>{pol.title}</h4>
                    <span className="policy-category">{pol.category}</span>
                  </div>
                  <button className="download-btn">Download PDF</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Safety Tips" && (
          <div className="tips-section">
            <h2>Campus Safety Practices</h2>
            <ul className="tips-list">
              <li><strong>Report early:</strong> Never delay reporting suspicious activities or safety threats.</li>
              <li><strong>Use anonymous channels:</strong> Sentra allows 100% anonymous submission if you fear retaliation.</li>
              <li><strong>Keep emergency contacts saved:</strong> Save campus security and local helplines on speed dial.</li>
              <li><strong>Travel in groups:</strong> Use well-lit campus paths during late hours.</li>
            </ul>
          </div>
        )}

        {activeTab === "Home" && (
          <div className="overview-hub-section">
            <h2>Building an Inclusive & Responsive Campus Community</h2>
            <p>
              Sentra Awareness Hub empowers students, faculty, and administration with knowledge, rights, and fast action pathways. Explore policies above or report any incident immediately.
            </p>
          </div>
        )}
      </div>
    </main>
  );

  if (user) {
    return (
      <div className={`app-layout ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Sidebar
          role={user.role}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="main-area">
          <DashboardNavbar
            title="Awareness Hub"
            subtitle="Campus Safety Operations, Helplines & Policy Resources"
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            isSidebarOpen={sidebarOpen}
          />
          {content}
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <Header />
      {content}
      <Footer />
    </div>
  );
}

export default AwarenessHub;
