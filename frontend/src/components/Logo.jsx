import "./Logo.css"

function Logo({ showSubtitle = false }) {
  return (
    <div className="brand">
      <img
        src="/logo.png"
        alt="Sentra"
        className="brand-logo"
      />

      {showSubtitle && (
        <span className="brand-subtitle">
          Incident Reporting & Response Dashboard
          <br />
          for Educational Institutions
        </span>
      )}
    </div>
  );
}

export default Logo;