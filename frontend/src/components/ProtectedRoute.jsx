import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function FullPageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="glass-panel flex items-center gap-3 rounded-full px-5 py-3 text-sm font-medium text-[var(--ink-muted)]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/25 border-t-[var(--accent)]" />
        <span>Verifying session...</span>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="animate-glass-in mx-auto max-w-md px-4 py-20 text-center">
        <div className="glass-panel rounded-[32px] p-8">
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--err-bg)', color: 'var(--err-ink)' }}
          >
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Access denied
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            This page requires administrator permissions. You are signed in as{' '}
            <strong className="text-[var(--ink)]">{user.role}</strong>.
          </p>
          <Link
            to="/dashboard"
            className="glass-btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
