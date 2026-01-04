import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // or store

function PrivateRoute({ children, requireVerification = false }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireVerification && !user.isEmailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return children;
}