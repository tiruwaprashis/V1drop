import { Navigate } from 'react-router-dom';
import { useApp } from '../../lib/AppContext';

export default function ProtectedRoute({ roles, children }) {
  const { currentUser, authLoading } = useApp();

  if (authLoading) return null; // brief silent-session check on load; avoid flashing a redirect
  if (!currentUser) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(currentUser.role)) {
    const home = currentUser.role === 'admin' ? '/admin' : currentUser.role === 'artist' ? '/artist' : '/dashboard';
    return <Navigate to={home} replace />;
  }
  return children;
}
