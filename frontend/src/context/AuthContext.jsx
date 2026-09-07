import { createContext, useContext, useState, useEffect } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("sentra_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Check and verify active session on initial load
  useEffect(() => {
    async function verifySession() {
      const token = localStorage.getItem("sentra_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await API.get("/auth/me");
        if (res.data && res.data.user) {
          const saved = JSON.parse(localStorage.getItem("sentra_user") || "{}");
          const verifiedUser = {
            id: res.data.user.userId,
            role: res.data.user.role,
            name: saved.name || (res.data.user.role === "admin" ? "Admin User" : "Student User"),
            initials: saved.initials || (res.data.user.role === "admin" ? "AU" : "SU"),
          };
          setUser(verifiedUser);
          localStorage.setItem("sentra_user", JSON.stringify(verifiedUser));
        }
      } catch (err) {
        console.warn("Session verification failed or expired:", err.message);
        // If token is invalid, clear stale credentials
        localStorage.removeItem("sentra_token");
        localStorage.removeItem("sentra_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, []);

  /**
   * Attempt login against the backend Express API.
   * Returns { ok: true, role } on success or { ok: false, error } on failure.
   */
  async function login(identifier, password) {
    try {
      const res = await API.post("/auth/login", {
        identifier: identifier.trim(),
        password,
      });

      const { token, user: userData } = res.data;

      const initials = userData.name
        ? userData.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
        : userData.role.slice(0, 2).toUpperCase();

      const sessionUser = {
        id: userData.id,
        name: userData.name,
        username: userData.username,
        email: userData.email,
        role: userData.role,
        initials,
      };

      if (token) {
        localStorage.setItem("sentra_token", token);
      }
      localStorage.setItem("sentra_user", JSON.stringify(sessionUser));
      setUser(sessionUser);

      return { ok: true, role: userData.role };
    } catch (error) {
      console.error("Login API error:", error);
      const message =
        error.response?.data?.message ||
        "Unable to connect to server. Please check your connection.";
      return { ok: false, error: message };
    }
  }

  /**
   * Register a new user dynamically against the backend Express API.
   */
  async function register(newUserData) {
    try {
      const res = await API.post("/auth/register", {
        name: newUserData.name.trim(),
        username: newUserData.username.trim(),
        email: newUserData.email.toLowerCase().trim(),
        password: newUserData.password,
        role: newUserData.role,
      });

      return { ok: true, message: res.data.message };
    } catch (error) {
      console.error("Registration API error:", error);
      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      return { ok: false, error: message };
    }
  }

  /**
   * Log out user and clear stored tokens.
   */
  async function logout() {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.warn("Logout request error (ignoring):", err.message);
    } finally {
      setUser(null);
      localStorage.removeItem("sentra_token");
      localStorage.removeItem("sentra_user");
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
