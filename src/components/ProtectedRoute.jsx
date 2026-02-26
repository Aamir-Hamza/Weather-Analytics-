import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCanAccessApp } from '../features/auth/authSlice';
import { isFirebaseConfigured } from '../services/firebase';

/**
 * If Firebase is configured, require auth OR guest (Skip); otherwise render children.
 */
export function ProtectedRoute({ children }) {
  const canAccess = useSelector(selectCanAccessApp);
  const location = useLocation();

  if (!isFirebaseConfigured()) {
    return children;
  }

  if (!canAccess) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
