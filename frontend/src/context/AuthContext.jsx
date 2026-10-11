import { createContext, useContext, useState, useEffect, useCallback } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Authentication check on app start using HTTP-only cookie (/api/auth/me)
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get("/auth/me");
      if (res.data && res.data.user) {
        const u = res.data.user;
        const initials = u.name
          ? u.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
          : (u.role || "ST").slice(0, 2).toUpperCase();

        setUser({
          ...u,
          initials,
        });
      } else {
        setUser(null);
      }
    } catch {
      // 401 Unauthorized or network issue: treated as logged out
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /**
   * Login user via backend HTTP-only cookie session
   */
  async function login(identifier, password) {
    try {
      const res = await API.post("/auth/login", {
        identifier: identifier.trim(),
        password,
      });

      const { user: userData } = res.data;

      const initials = userData.name
        ? userData.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
        : (userData.role || "ST").slice(0, 2).toUpperCase();

      const sessionUser = {
        ...userData,
        initials,
      };

      setUser(sessionUser);
      return { ok: true, role: userData.role, user: sessionUser };
    } catch (error) {
      console.error("Login API error:", error);
      const message =
        error.response?.data?.message ||
        "Unable to connect to server. Please check your connection.";
      return { ok: false, error: message };
    }
  }

  /**
   * Register a new user dynamically against the backend Express API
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
   * Log out user via backend endpoint (clears cookie)
   */
  async function logout() {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.warn("Logout request error (ignoring):", err.message);
    } finally {
      setUser(null);
    }
  }

  /**
   * Update student profile (username and/or password)
   */
  async function updateProfile(profileData) {
    try {
      const res = await API.put("/auth/profile", profileData);
      if (res.data && res.data.user) {
        setUser((prev) => ({
          ...prev,
          ...res.data.user,
        }));
      }
      return { ok: true, message: res.data.message };
    } catch (error) {
      console.error("Profile update error:", error);
      const message =
        error.response?.data?.message ||
        "Failed to update profile.";
      return { ok: false, error: message };
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        checkAuth,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
