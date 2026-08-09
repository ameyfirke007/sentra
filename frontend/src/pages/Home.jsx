import Header from "../components/Header";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      <Header />

      {/* Hero */}
      <section className="hero">

        <div className="hero-content">

          <h1>
            A Safer Campus,
            <br />
            <span>A Stronger Tomorrow</span>
          </h1>

          <p>
            Report incidents, track progress, and access
            <br />
            safety resources — all in one place.
          </p>

          <div className="hero-actions">
            <a href="/report-incident" className="hero-primary">
              Report Incident
            </a>

            <a href="/about" className="hero-secondary">
              Learn More
            </a>
          </div>

        </div>

        <div className="hero-image">
          <img
            src="/campus-illustration.png"
            alt="Students on a campus"
          />
        </div>

      </section>

      {/* Feature Cards */}
      <section className="features">

        <div className="feature-card">
          <div className="feature-icon">
            <svg viewBox="0 0 40 40" fill="none">
              <path
                d="M20 4L33 9V18C33 26 28 32 20 35C12 32 7 26 7 18V9L20 4Z"
                stroke="currentColor"
                strokeWidth="2.5"
              />

              <path
                d="M14 20L18 24L26 16"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <h3>Report Safely</h3>
            <p>
              Submit incidents securely
              <br />
              and anonymously.
            </p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <svg viewBox="0 0 40 40" fill="none">
              <circle
                cx="18"
                cy="18"
                r="8"
                stroke="currentColor"
                strokeWidth="2.5"
              />

              <path
                d="M24 24L31 31"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <h3>Track Progress</h3>
            <p>
              Get real-time updates
              <br />
              on your report.
            </p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <svg viewBox="0 0 40 40" fill="none">
              <path
                d="M5 8C5 6.9 5.9 6 7 6H16C18.2 6 20 7.8 20 10V33C20 30.8 18.2 29 16 29H7C5.9 29 5 28.1 5 27V8Z"
                stroke="currentColor"
                strokeWidth="2.5"
              />

              <path
                d="M35 8C35 6.9 34.1 6 33 6H24C21.8 6 20 7.8 20 10V33C20 30.8 21.8 29 24 29H33C34.1 29 35 28.1 35 27V8Z"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div>
            <h3>Access Resources</h3>
            <p>
              Stay informed with safety
              <br />
              guidelines and helpfulness.
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}

export default Home;