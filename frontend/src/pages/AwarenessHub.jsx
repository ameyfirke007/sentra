import { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Sidebar from "../components/sidebar";
import DashboardNavbar from "../components/DashboardNavbar";
import AwarenessSection from "../components/AwarenessSection";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./AwarenessHub.css";

function AwarenessHub() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [liveItems, setLiveItems] = useState([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveError, setLiveError] = useState("");

  useEffect(() => {
    let mounted = true;
    API.get("/awareness")
      .then((res) => {
        if (!mounted) return;
        setLiveItems(Array.isArray(res.data?.items) ? res.data.items : []);
      })
      .catch((err) => {
        if (!mounted) return;
        console.error("Failed to load Awareness Hub:", err);
        setLiveError("Unable to load Awareness Hub content.");
      })
      .finally(() => {
        if (mounted) setLiveLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const policies = [
    { title: "Policy on Prevention of Bullying", category: "Conduct", updated: "Jan 2026" },
    { title: "Sexual Harassment Guidelines (POSH)", category: "Legal & Safety", updated: "Mar 2026" },
    { title: "Campus Cybersecurity & Data Privacy", category: "IT Policy", updated: "Feb 2026" },
    { title: "Hostel & Resident Safety Regulations", category: "Campus Rules", updated: "Apr 2026" },
  ];

  const helplineSections = liveItems.filter((item) => item.section === "helpline");
  const guidelineSections = liveItems.filter(
    (item) => item.section === "guideline" || item.section === "prevention"
  );
  const policySections = liveItems.filter((item) => item.section === "policy");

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
            {liveLoading ? (
              <p style={{ color: "#64748b", marginTop: "12px" }}>Loading helplines...</p>
            ) : liveError ? (
              <p style={{ color: "#dc2626", marginTop: "12px" }}>{liveError}</p>
            ) : helplineSections.length === 0 ? (
              <p style={{ color: "#64748b", marginTop: "12px" }}>No helpline contacts published right now.</p>
            ) : (
              <div className="helpline-grid">
                {helplineSections.flatMap((sec) =>
                  (sec.items || []).map((line, idx) => {
                    const colonIdx = line.indexOf(":");
                    const title = colonIdx > 0 ? line.slice(0, colonIdx).trim() : sec.title;
                    const value = colonIdx > 0 ? line.slice(colonIdx + 1).trim() : line;
                    return (
                      <div className="helpline-card" key={`${sec._id}-${idx}`}>
                        <h4>{title}</h4>
                        <p className="phone-number">{value}</p>
                        <span className="availability">{sec.title}</span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "Policies" && (
          <div className="policies-section">
            <h2>Official Institutional Policies</h2>
            {policySections.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginTop: "16px", marginBottom: "24px" }}>
                {policySections.map((sec) => (
                  <div key={sec._id} style={{ background: "#f8fafc", padding: "18px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 8px 0", color: "#1e3a8a" }}>
                      {sec.icon || "📄"} {sec.title}
                    </h4>
                    {sec.description && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 8px 0" }}>{sec.description}</p>}
                    {sec.items?.length > 0 && (
                      <ul className="tips-list" style={{ marginTop: "8px", fontSize: "13px" }}>
                        {sec.items.map((line, i) => <li key={i}>{line}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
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
            {liveLoading ? (
              <p style={{ color: "#64748b", marginTop: "12px" }}>Loading safety guidelines...</p>
            ) : liveError ? (
              <p style={{ color: "#dc2626", marginTop: "12px" }}>{liveError}</p>
            ) : guidelineSections.length === 0 ? (
              <p style={{ color: "#64748b", marginTop: "12px" }}>No safety guidelines published right now.</p>
            ) : (
              guidelineSections.map((sec) => (
                <div key={sec._id} style={{ marginTop: "18px" }}>
                  <h3 style={{ color: "#1e3a8a", fontSize: "17px", marginBottom: "8px" }}>
                    {sec.icon || "🛡️"} {sec.title}
                  </h3>
                  {sec.description && (
                    <p style={{ color: "#475569", fontSize: "14px", marginBottom: "8px" }}>{sec.description}</p>
                  )}
                  <ul className="tips-list">
                    {(sec.items || []).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "Home" && (
          <div className="overview-hub-section">
            <h2 style={{ marginBottom: "8px" }}>Building an Inclusive &amp; Responsive Campus Community</h2>
            <p style={{ marginBottom: "20px", color: "#475569" }}>
              Sentra Awareness Hub empowers students, faculty, and administration with knowledge, rights, and fast action pathways. Explore guidance below or report any incident immediately.
            </p>
            <AwarenessSection canEdit={false} showHeader={false} />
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
