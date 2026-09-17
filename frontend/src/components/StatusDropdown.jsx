import { useState, useRef, useEffect } from "react";
import "./StatusDropdown.css";

const STATUS_OPTIONS = [
  "All Statuses",
  "Pending",
  "Under Review",
  "In Review",
  "In Progress",
  "Resolved",
];

function StatusDropdown({ value = "All Statuses", onChange, options = STATUS_OPTIONS, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Normalize displayed value if passed "All"
  const displayValue = value === "All" ? "All Statuses" : value;

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    setIsOpen(false);
    if (onChange) {
      // If parent expects "All", or exact string
      onChange(option === "All Statuses" ? "All" : option);
    }
  };

  return (
    <div className={`status-dropdown-wrapper ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className={`status-dropdown-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="status-dropdown-text">{displayValue}</span>
        <svg
          className={`status-dropdown-chevron ${isOpen ? "rotated" : ""}`}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <ul className="status-dropdown-menu" role="listbox">
          {options.map((option) => {
            const isSelected =
              displayValue === option || (value === "All" && option === "All Statuses");
            return (
              <li
                key={option}
                role="option"
                aria-selected={isSelected}
                className={`status-dropdown-item ${isSelected ? "selected" : ""}`}
                onClick={() => handleSelect(option)}
              >
                {option}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default StatusDropdown;
