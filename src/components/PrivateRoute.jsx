import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield } from 'lucide-react';

/**
 * PrivateRoute
 *
 * Wraps all /app/* routes that require authentication.
 * - While the initial auth check is running → shows a full-screen loading spinner.
 * - If unauthenticated → redirects to /app/login (replace: true avoids back-button loops).
 * - If authenticated → renders <Outlet /> (the matched child route).
 */
export default function PrivateRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-deep-navy">
        {/* Pulsing shield logo */}
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-electric-cyan/20 to-violet-accent/20 border border-electric-cyan/40 flex items-center justify-center shadow-[0_0_40px_rgba(0,217,219,0.3)]">
            <Shield className="w-10 h-10 text-electric-cyan animate-pulse" />
          </div>
          {/* Spinning ring */}
          <div className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-electric-cyan animate-spin" />
        </div>
        <p className="text-muted-gray text-sm font-mono tracking-widest animate-pulse">
          AUTHENTICATING...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/app/login" replace />;
  }

  return <Outlet />;
}
