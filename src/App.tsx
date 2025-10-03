import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import FreelancerDashboard from "./pages/FreelancerDashboard";
import ClientDashboard from "./pages/ClientDashboard";
import ProfilePage from "./pages/ProfilePage";
import FreelancerOnboarding from "./pages/FreelancerOnboarding";
import ClientOnboarding from "./pages/ClientOnboarding";
import LandingPage from "./pages/LandingPage";
import { useAuth } from "./contexts/AuthContext";

export default function App() {
  const { profile, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  return (
    <Routes>
      {/* Landing page / login / signup */}
      <Route path="/" element={<LandingPage />} />

      {/* Onboarding */}
      <Route
        path="/onboarding/freelancer"
        element={
          profile &&
          !profile.onboardingCompleted &&
          profile.role === "freelancer" ? (
            <FreelancerOnboarding />
          ) : (
            <Navigate to="/freelancer/dashboard" replace />
          )
        }
      />
      <Route
        path="/onboarding/client"
        element={
          profile &&
          !profile.onboardingCompleted &&
          profile.role === "client" ? (
            <ClientOnboarding />
          ) : (
            <Navigate to="/client/dashboard" replace />
          )
        }
      />

      {/* Protected pages */}
      <Route
        path="/freelancer/dashboard"
        element={
          <ProtectedRoute>
            <FreelancerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/client/dashboard"
        element={
          <ProtectedRoute>
            <ClientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
