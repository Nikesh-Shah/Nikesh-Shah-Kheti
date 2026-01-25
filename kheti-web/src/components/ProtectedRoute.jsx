import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If authenticated but role not allowed, redirect based on user's role
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    switch (user?.role) {
      case 'FARMER':
        return <Navigate to="/farmer/dashboard" replace />;
      case 'ADMIN':
        return <Navigate to="/admin/dashboard" replace />;
      case 'BUYER':
        return <Navigate to="/" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  // If authenticated and role is allowed, render the children
  return children;
};

export default ProtectedRoute;
