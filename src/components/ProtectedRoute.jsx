import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';
import Spinner from './Spinner';

export default function ProtectedRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  // Demo mode has no accounts; let people look around the admin screens (nothing saves).
  if (!isFirebaseConfigured) return children;
  if (loading) return <Spinner label="Checking your account" />;
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}
