// src/components/ProtectedRoute.tsx
import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

/**
 * ProtectedRoute ensures that only authenticated users can access the wrapped routes.
 * If no token is present, the user is redirected to the login page.
 * The component renders an <Outlet /> so that nested routes work as expected.
 */
const ProtectedRoute: React.FC = () => {
  const { token } = useContext(AuthContext);

  if (!token) {
    // Not authenticated – send to login
    return <Navigate to="/login" replace />;
  }

  // Authenticated – render child routes
  return <Outlet />;
};

export default ProtectedRoute;
