import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      {/* Navbar */}
      <header className="home-navbar">
        <div className="home-logo">SENTRA</div>

        <nav>
          <a href="/">Home</a>
          <a href="/awareness">Awareness</a>
        </nav>
      </header>

      {/* Hero Section */}
      <main>
        <section className="hero-section">
          <div className="hero-content">
            <h1>Incident Reporting Made Safer</h1>

            <p>
              Report incidents securely and track their progress
              with confidence.
            </p>

            <div className="hero-buttons">
              <a href="/login" className="primary-button">
                 Admin Register
              </a>

              <a href="/login" className="primary-button">
                User Register
              </a>
            </div>
          </div>
        </section>

        {/* Information Section */}
        <section className="info-section">

          <div className="info-card">
            <h2>Safety & Confidentiality</h2>
            <p>
              Sentra provides a secure platform for reporting
              incidents while keeping user information private.
            </p>
          </div>

          <div className="info-card">
            <h2>How It Works</h2>
            <p>
              Submit an incident, receive a unique reference ID,
              and track its progress.
            </p>
          </div>

          <div className="info-card">
            <h2>Awareness Resources</h2>
            <p>
              Learn about safety guidelines, prevention measures,
              and useful resources.
            </p>
          </div>

        </section>
      </main>

    </div>
  );
}

export default Home;