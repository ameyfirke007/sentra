import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// ──────────────────────────────────────────────────────────
// Default initial users
// ──────────────────────────────────────────────────────────
const DEFAULT_USERS = [
  {
    username: "student@sentra.edu",
    email: "student@sentra.edu",
    password: "student123",
    role: "student",
    name: "Pranjal Patil",
    initials: "PP",
  },
  {
    username: "admin@sentra.edu",
    email: "admin@sentra.edu",
    password: "admin123",
    role: "admin",
    name: "Admin User",
    initials: "AU",
  },
];

export function AuthProvider({ children }) {
  // Load users from localStorage, defaulting to DEFAULT_USERS
  const [users, setUsers] = useState(() => {
    try {
      const savedUsers = localStorage.getItem("sentra_users");
      return savedUsers ? JSON.parse(savedUsers) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  const [user, setUser] = useState(() => {
    // Persist session across page refreshes
    try {
      const saved = sessionStorage.getItem("sentra_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  /**
   * Attempt login. Returns { ok: true, role } on success or { ok: false, error } on failure.
   */
  function login(identifier, password) {
    const found = users.find(
      (u) =>
        (u.username.toLowerCase() === identifier.toLowerCase() ||
         (u.email && u.email.toLowerCase() === identifier.toLowerCase())) &&
        u.password === password
    );

    if (!found) {
      return { ok: false, error: "Invalid email/username or password. Please try again." };
    }

    const sessionUser = {
      name: found.name,
      initials: found.initials || found.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2),
      role: found.role,
      username: found.username,
    };

    setUser(sessionUser);
    sessionStorage.setItem("sentra_user", JSON.stringify(sessionUser));
    return { ok: true, role: found.role };
  }

  /**
   * Register a new user dynamically.
   */
  function register(newUserData) {
    const exists = users.some(
      (u) =>
        u.username.toLowerCase() === newUserData.username.toLowerCase() ||
        (u.email && newUserData.email && u.email.toLowerCase() === newUserData.email.toLowerCase())
    );

    if (exists) {
      return { ok: false, error: "Username or email is already registered." };
    }

    const initials = newUserData.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const newUser = {
      username: newUserData.username,
      email: newUserData.email,
      password: newUserData.password,
      role: newUserData.role,
      name: newUserData.name,
      initials: initials,
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem("sentra_users", JSON.stringify(updatedUsers));
    return { ok: true };
  }

  function logout() {
    setUser(null);
    sessionStorage.removeItem("sentra_user");
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
