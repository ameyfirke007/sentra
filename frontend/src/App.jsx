import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home           from "./pages/Home";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import About          from "./pages/About";
import Contact        from "./pages/Contact";
import AwarenessHub   from "./pages/AwarenessHub";
import ReportIncident from "./pages/ReportIncident";
import TrackIncident  from "./pages/TrackIncident";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard   from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ── Public routes ─────────────────────────────── */}
          <Route path="/"                element={<Home />} />
          <Route path="/login"           element={<Login />} />
          <Route path="/register"        element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/about"           element={<About />} />
          <Route path="/contact"         element={<Contact />} />
          <Route path="/awareness"       element={<AwarenessHub />} />
          <Route path="/track"           element={<TrackIncident />} />

          {/* ── Protected — any logged-in user ────────────── */}
          <Route
            path="/report-incident"
            element={
              <ProtectedRoute>
                <ReportIncident />
              </ProtectedRoute>
            }
          />

          {/* ── Protected — students & staff ───────────────── */}
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute allowedRoles={["student", "staff"]}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff-dashboard"
            element={
              <ProtectedRoute allowedRoles={["student", "staff"]}>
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