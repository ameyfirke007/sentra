import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from "react";
import "../components/Toast.css";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const activeTimersRef = useRef(new Map());
  const recentToastsRef = useRef(new Map());

  // Clean up all timers on unmount
  useEffect(() => {
    const timers = activeTimersRef.current;
    return () => {
      timers.forEach(({ exitTimer, removeTimer }) => {
        clearTimeout(exitTimer);
        clearTimeout(removeTimer);
      });
      timers.clear();
    };
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timers = activeTimersRef.current.get(id);
    if (timers) {
      clearTimeout(timers.exitTimer);
      clearTimeout(timers.removeTimer);
      activeTimersRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback((message, type = "success", duration = 4000) => {
    if (!message || typeof message !== "string") return;

    const trimmedMsg = message.trim();
    if (!trimmedMsg) return;

    // Deduplication check: prevent identical toast within 1.5 seconds
    const now = Date.now();
    const lastShown = recentToastsRef.current.get(trimmedMsg);
    if (lastShown && now - lastShown < 1500) {
      return;
    }
    recentToastsRef.current.set(trimmedMsg, now);

    const id = `toast_${now}_${Math.random().toString(36).substr(2, 6)}`;
    const newToast = {
      id,
      message: trimmedMsg,
      type: ["success", "error", "info"].includes(type) ? type : "success",
      isExiting: false,
    };

    setToasts((prev) => [...prev, newToast]);

    // Setup auto-dismiss timers: exit animation, then removal
    const exitDelay = Math.max(duration - 320, 1000);
    const exitTimer = setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isExiting: true } : t))
      );
    }, exitDelay);

    const removeTimer = setTimeout(() => {
      removeToast(id);
    }, duration);

    activeTimersRef.current.set(id, { exitTimer, removeTimer });
  }, [removeToast]);

  const showSuccess = useCallback((msg) => showToast(msg, "success"), [showToast]);
  const showError = useCallback((msg) => showToast(msg, "error"), [showToast]);
  const showInfo = useCallback((msg) => showToast(msg, "info"), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, showSuccess, showError, showInfo }}>
      {children}

      {/* Floating Popup Stack (Top-Right, Auto-disappearing, No close button, No progress bar) */}
      <div className="sentra-toast-container" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`sentra-toast-item toast-${toast.type} ${toast.isExiting ? "exiting" : ""}`}
            role="status"
          >
            <div className={`sentra-toast-icon icon-${toast.type}`}>
              {toast.type === "success" && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {toast.type === "error" && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              )}
              {toast.type === "info" && (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              )}
            </div>

            <div className="sentra-toast-message">
              {toast.message}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
