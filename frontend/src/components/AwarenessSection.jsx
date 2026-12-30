import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const SECTION_TYPES = [
  { value: "guideline", label: "Safety Guidelines" },
  { value: "helpline", label: "Helplines" },
  { value: "prevention", label: "Incident Prevention" },
  { value: "policy", label: "Campus Policy" },
  { value: "general", label: "General" },
];

const INITIAL_FORM = {
  title: "",
  icon: "🛡️",
  section: "guideline",
  description: "",
  itemsText: "",
};

function renderLine(line, isHelpline) {
  if (isHelpline) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 60) {
      return (
        <>
          <strong>{line.slice(0, colonIdx + 1)}</strong>
          {line.slice(colonIdx + 1)}
        </>
      );
    }
  }
  return line;
}

function AwarenessSection({ canEdit = false, onBack, showHeader = true }) {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  // Strictly double-guard edit controls: only when caller opts in AND user is admin
  const isAdminEditable = Boolean(canEdit && user?.role === "admin");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state (Admin only)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/awareness");
      setItems(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (err) {
      console.error("Failed to load Awareness Hub:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load Awareness Hub content right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    API.get("/awareness")
      .then((res) => {
        if (!isMounted) return;
        setItems(Array.isArray(res.data?.items) ? res.data.items : []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to load Awareness Hub:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load Awareness Hub content right now."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Close modal with Escape key
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      icon: item.icon || "🛡️",
      section: item.section || "general",
      description: item.description || "",
      itemsText: Array.isArray(item.items) ? item.items.join("\n") : "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingItem(null);
    setFormError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    const cleanTitle = form.title.trim();
    const cleanDescription = form.description.trim();
    const parsedItems = form.itemsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (!cleanTitle) {
      setFormError("Section title is required.");
      return;
    }

    if (!cleanDescription && parsedItems.length === 0) {
      setFormError("Please add a description or at least one bullet point.");
      return;
    }

    const payload = {
      title: cleanTitle,
      icon: form.icon.trim() || "🛡️",
      section: form.section,
      description: cleanDescription,
      items: parsedItems,
    };

    try {
      setSaving(true);
      if (editingItem?._id) {
        const res = await API.put(`/awareness/${editingItem._id}`, payload);
        const updated = res.data?.item;
        if (updated) {
          setItems((prev) =>
            prev.map((entry) => (entry._id === updated._id ? updated : entry))
          );
        } else {
          await fetchItems();
        }
        showSuccess("Awareness Hub section updated successfully!");
      } else {
        const res = await API.post("/awareness", payload);
        const created = res.data?.item;
        if (created) {
          setItems((prev) => [...prev, created]);
        } else {
          await fetchItems();
        }
        showSuccess("Awareness Hub section added successfully!");
      }
      setModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      console.error("Error saving Awareness Hub item:", err);
      const msg =
        err.response?.data?.message || "Failed to save Awareness Hub section.";
      setFormError(msg);
      showError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!item?._id) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This will remove it from all dashboards.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(item._id);
      await API.delete(`/awareness/${item._id}`);
      setItems((prev) => prev.filter((entry) => entry._id !== item._id));
      showSuccess("Awareness Hub section deleted successfully!");
    } catch (err) {
      console.error("Error deleting Awareness Hub item:", err);
      const msg =
        err.response?.data?.message || "Failed to delete Awareness Hub section.";
      showError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="recent-reports-card">
      {showHeader && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 4px 0", fontSize: "20px" }}>
              Campus Awareness &amp; Safety Guidance
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
              {isAdminEditable
                ? "Edit or delete sections below. Changes appear immediately across all dashboards."
                : "Safety resources, emergency protocols, and support services for our university community."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            {isAdminEditable && (
              <button
                type="button"
                className="btn-primary"
                onClick={openAddModal}
                style={{ padding: "7px 14px", fontSize: "12.5px" }}
              >
                + Add Section
              </button>
            )}

            {onBack && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onBack}
                style={{ padding: "6px 12px", fontSize: "12px" }}
              >
                ← Back to Dashboard
              </button>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ padding: "36px", textAlign: "center", color: "#64748b" }}>
          <div className="spinner" style={{ margin: "0 auto 10px" }}></div>
          <p style={{ margin: 0, fontSize: "13px" }}>Loading Awareness Hub...</p>
        </div>
      ) : error ? (
        <div
          style={{
            padding: "20px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "10px",
            color: "#b91c1c",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
          role="alert"
        >
          <span style={{ fontSize: "13.5px" }}>{error}</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={fetchItems}
            style={{ padding: "6px 12px", fontSize: "12px" }}
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            padding: "40px 20px",
            textAlign: "center",
            color: "#64748b",
            background: "#f8fafc",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
          }}
        >
          <p style={{ margin: "0 0 12px 0", fontSize: "14px" }}>
            No Awareness Hub sections are currently published.
          </p>
          {isAdminEditable && (
            <button
              type="button"
              className="btn-primary"
              onClick={openAddModal}
              style={{ padding: "8px 16px", fontSize: "13px" }}
            >
              + Add First Section
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "18px",
          }}
        >
          {items.map((item) => {
            const isHelpline = item.section === "helpline";
            const isDeleting = deletingId === item._id;

            return (
              <div
                key={item._id}
                style={{
                  background: "#f8fafc",
                  padding: "18px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "10px",
                  }}
                >
                  <h4
                    style={{
                      margin: 0,
                      color: "#1e3a8a",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "15px",
                    }}
                  >
                    <span>{item.icon || "🛡️"}</span>
                    <span>{item.title}</span>
                  </h4>

                  {isAdminEditable && (
                    <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        disabled={isDeleting}
                        aria-label={`Edit ${item.title}`}
                        style={{
                          padding: "4px 10px",
                          fontSize: "11.5px",
                          fontWeight: 600,
                          color: "#2563eb",
                          background: "#eff6ff",
                          border: "1px solid #bfdbfe",
                          borderRadius: "6px",
                          cursor: isDeleting ? "not-allowed" : "pointer",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        disabled={isDeleting}
                        aria-label={`Delete ${item.title}`}
                        style={{
                          padding: "4px 10px",
                          fontSize: "11.5px",
                          fontWeight: 600,
                          color: "#dc2626",
                          background: "#fee2e2",
                          border: "1px solid #fecaca",
                          borderRadius: "6px",
                          cursor: isDeleting ? "not-allowed" : "pointer",
                          opacity: isDeleting ? 0.6 : 1,
                        }}
                      >
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </div>

                {item.description && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      color: "#475569",
                      lineHeight: "1.6",
                    }}
                  >
                    {item.description}
                  </p>
                )}

                {Array.isArray(item.items) && item.items.length > 0 && (
                  <ul
                    style={{
                      listStyle: isHelpline ? "none" : "disc",
                      paddingLeft: isHelpline ? 0 : "18px",
                      margin: 0,
                      fontSize: "13px",
                      color: "#475569",
                      lineHeight: isHelpline ? "2" : "1.8",
                    }}
                  >
                    {item.items.map((line, idx) => (
                      <li key={idx}>{renderLine(line, isHelpline)}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Add/Edit Modal */}
      {isAdminEditable && modalOpen && (
        <div
          className="modal-overlay"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="awareness-modal-title"
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "560px" }}
          >
            <div className="modal-header">
              <div>
                <h3 id="awareness-modal-title" style={{ margin: 0 }}>
                  {editingItem ? "Edit Awareness Hub Section" : "Add Awareness Hub Section"}
                </h3>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} noValidate>
              <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {formError && (
                  <div className="auth-error-banner" role="alert" style={{ margin: 0 }}>
                    {formError}
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: "12px" }}>
                  <div>
                    <label
                      htmlFor="awareness-title"
                      style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}
                    >
                      Section Title *
                    </label>
                    <input
                      id="awareness-title"
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. Safety Guidelines"
                      maxLength={150}
                      disabled={saving}
                      className="sentra-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="awareness-icon"
                      style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}
                    >
                      Icon
                    </label>
                    <input
                      id="awareness-icon"
                      type="text"
                      value={form.icon}
                      onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                      placeholder="🛡️"
                      maxLength={16}
                      disabled={saving}
                      className="sentra-input"
                      style={{ textAlign: "center" }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="awareness-section"
                    style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}
                  >
                    Category
                  </label>
                  <select
                    id="awareness-section"
                    value={form.section}
                    onChange={(e) => setForm((prev) => ({ ...prev, section: e.target.value }))}
                    disabled={saving}
                    className="sentra-select"
                    style={{ width: "100%" }}
                  >
                    {SECTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="awareness-description"
                    style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}
                  >
                    Description (Optional)
                  </label>
                  <textarea
                    id="awareness-description"
                    rows="2"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief intro text for this section..."
                    maxLength={1000}
                    disabled={saving}
                    className="sentra-input"
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="awareness-items"
                    style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}
                  >
                    Points / Contacts (one per line)
                  </label>
                  <textarea
                    id="awareness-items"
                    rows="5"
                    value={form.itemsText}
                    onChange={(e) => setForm((prev) => ({ ...prev, itemsText: e.target.value }))}
                    placeholder={"Keep emergency helpline numbers saved on speed dial.\nCampus Dispatch Control: +1 (800) 555-SAFE"}
                    disabled={saving}
                    className="sentra-input"
                    style={{ resize: "vertical" }}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingItem ? "Save Changes" : "Create Section"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AwarenessSection;
