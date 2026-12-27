import { useCallback, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Snackbar from './components/Snackbar';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { checkHealth } from './services/authApi';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('authvault-theme') || 'light');
  const [dbStatus, setDbStatus] = useState('checking');
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('authvault-theme', theme);
  }, [theme]);

  useEffect(() => {
    checkHealth()
      .then((res) => setDbStatus(res.database === 'connected' ? 'connected' : 'offline'))
      .catch(() => setDbStatus('offline'));
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Drifting soft atmospheric backdrop for real Liquid Glass refraction */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          dbStatus={dbStatus}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onNotify={notify}
        />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login onNotify={notify} />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register onNotify={notify} />
                </GuestRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard onNotify={notify} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings onNotify={notify} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <Admin onNotify={notify} />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      <Snackbar toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
