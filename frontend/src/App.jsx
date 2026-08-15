import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home           from "./pages/Home";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import AwarenessHub   from "./pages/AwarenessHub";
import ReportIncident from "./pages/ReportIncident";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard   from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ── Public routes ─────────────────────────────── */}
          <Route path="/"          element={<Home />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />
          <Route path="/awareness" element={<AwarenessHub />} />

          {/* Placeholder public pages (Header links) */}
          <Route path="/about"   element={<Home />} />
          <Route path="/contact" element={<Home />} />

          {/* ── Protected — any logged-in user ────────────── */}
          <Route
            path="/report-incident"
            element={
              <ProtectedRoute>
                <ReportIncident />
              </ProtectedRoute>
            }
          />

          {/* ── Protected — students only ──────────────────── */}
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Protected — admins only ────────────────────── */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;