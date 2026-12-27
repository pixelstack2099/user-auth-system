import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ dbStatus, theme, onToggleTheme, onNotify }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    onNotify('Signed out safely');
    navigate('/login', { replace: true });
  };

  const navClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
        : 'text-[var(--ink-muted)] hover:bg-black/[0.04] hover:text-[var(--ink)] dark:hover:bg-white/[0.06]'
    }`;

  return (
    <div className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
      <header className="glass-nav mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 rounded-full px-3 sm:px-4">
        <div className="flex items-center gap-2.5">
          <Link
            to={user ? '/dashboard' : '/'}
            className="group flex items-center gap-2.5 rounded-full pr-1 transition-transform active:scale-[0.97]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.6)] transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              AuthVault
            </span>
          </Link>

          <span
            className="glass-pill hidden items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium sm:inline-flex"
            style={{
              backgroundColor:
                dbStatus === 'connected'
                  ? 'var(--ok-bg)'
                  : dbStatus === 'checking'
                    ? 'var(--glass-bg-subtle)'
                    : 'var(--err-bg)',
              color:
                dbStatus === 'connected'
                  ? 'var(--ok-ink)'
                  : dbStatus === 'checking'
                    ? 'var(--ink-muted)'
                    : 'var(--err-ink)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {dbStatus === 'connected'
              ? 'Synced'
              : dbStatus === 'checking'
                ? 'Connecting'
                : 'Offline'}
          </span>
        </div>

        <nav className="flex items-center gap-1">
          {user ? (
            <>
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
              <NavLink to="/settings" className={navClass}>
                Settings
              </NavLink>
              {isAdmin ? (
                <NavLink to="/admin" className={navClass}>
                  Admin
                </NavLink>
              ) : null}
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="glass-btn-primary ml-0.5 rounded-full px-4 py-1.5 text-[13px] font-medium"
              >
                Create account
              </NavLink>
            </>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="ml-1 flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-all duration-200 hover:bg-black/[0.06] hover:text-[var(--ink)] active:scale-90 dark:hover:bg-white/[0.09]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-all duration-200 hover:bg-[var(--err-bg)] hover:text-[var(--err-ink)] active:scale-90"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : null}
        </nav>
      </header>
    </div>
  );
}
