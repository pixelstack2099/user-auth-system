import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  KeyRound,
  Settings,
  Users,
  Clock,
  RefreshCw,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/password';

export default function Dashboard({ onNotify }) {
  const { user, session, isAdmin, refreshSession } = useAuth();
  const [verifying, setVerifying] = useState(false);

  const handleVerifySession = async () => {
    setVerifying(true);
    try {
      const res = await refreshSession();
      if (res) onNotify('JWT session verified via /api/auth/me');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Greeting Glass Card */}
      <section className="animate-glass-in glass-panel rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-xl font-semibold text-[var(--accent-soft-ink)] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.65)]">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[28px]">
                  Hello, {user?.name}
                </h1>
                <span
                  className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                  style={
                    isAdmin
                      ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-ink)' }
                      : { backgroundColor: 'var(--ok-bg)', color: 'var(--ok-ink)' }
                  }
                >
                  {user?.role}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleVerifySession}
              disabled={verifying}
              className="glass-btn-soft inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium disabled:opacity-55"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${verifying ? 'animate-spin' : ''}`} />
              Verify session
            </button>
            <Link
              to="/settings"
              className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
            >
              <Settings className="h-3.5 w-3.5" />
              Account settings
            </Link>
          </div>
        </div>

        {user?.bio ? (
          <p className="mt-5 rounded-2xl border border-[var(--glass-border-outer)] bg-[var(--glass-bg-subtle)] px-4 py-3 text-sm text-[var(--ink-muted)]">
            {user.bio}
          </p>
        ) : null}
      </section>

      {/* Info Glass Grid */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className="animate-glass-delay-1 glass-panel glass-panel-interactive rounded-[30px] p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <KeyRound className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
              Active JWT session
            </h2>
          </div>

          <dl className="mt-5 divide-y divide-black/[0.07] text-sm dark:divide-white/[0.08]">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Transport</dt>
              <dd className="rounded-lg bg-[var(--glass-bg-subtle)] px-2.5 py-0.5 font-mono text-xs text-[var(--ink)]">
                {session?.source === 'bearer' ? 'Bearer Header' : 'HttpOnly Cookie'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Issuer</dt>
              <dd className="font-mono text-xs text-[var(--ink)]">
                {session?.issuer || 'authvault'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Issued at</dt>
              <dd className="text-xs text-[var(--ink)]">{formatDateTime(session?.issuedAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Expires at</dt>
              <dd className="text-xs text-[var(--ink)]">{formatDateTime(session?.expiresAt)}</dd>
            </div>
          </dl>
        </section>

        <section className="animate-glass-delay-2 glass-panel glass-panel-interactive rounded-[30px] p-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--ok-bg)', color: 'var(--ok-ink)' }}
            >
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
              Account activity
            </h2>
          </div>

          <dl className="mt-5 divide-y divide-black/[0.07] text-sm dark:divide-white/[0.08]">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <UserCheck className="h-3.5 w-3.5" />
                Member since
              </dt>
              <dd className="text-xs text-[var(--ink)]">{formatDateTime(user?.createdAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <Clock className="h-3.5 w-3.5" />
                Last sign-in
              </dt>
              <dd className="text-xs text-[var(--ink)]">{formatDateTime(user?.lastLoginAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--ok-ink)' }} />
                Password hashing
              </dt>
              <dd className="font-mono text-xs text-[var(--ink)]">bcrypt (12 rounds)</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[var(--ink-muted)]">Protected route</dt>
              <dd className="text-xs font-semibold" style={{ color: 'var(--ok-ink)' }}>
                Authorized
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Admin Quick Link */}
      {isAdmin ? (
        <section className="animate-glass-delay-2 glass-panel glass-panel-interactive mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[30px] p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                Administrator Directory
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Manage registered user accounts and role permissions (RBAC).
              </p>
            </div>
          </div>
          <Link
            to="/admin"
            className="glass-btn-soft rounded-full px-4 py-2 text-xs font-semibold text-[var(--accent-soft-ink)]"
          >
            Open Admin Panel
          </Link>
        </section>
      ) : null}
    </div>
  );
}
