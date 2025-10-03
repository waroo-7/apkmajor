import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({
  children,
}: {
  children: JSX.Element;
}) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) return <Navigate to="/" replace />; // back to landing/login

  if (
    profile?.role === "client" &&
    window.location.pathname.startsWith("/freelancer")
  ) {
    return <Navigate to="/client/dashboard" replace />;
  }

  if (
    profile?.role === "freelancer" &&
    window.location.pathname.startsWith("/client")
  ) {
    return <Navigate to="/freelancer/dashboard" replace />;
  }

  return children;
}
