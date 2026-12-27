import { useCallback, useEffect, useState } from 'react';
import { Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAllUsers, updateUserRole, adminDeleteUser } from '../services/authApi';
import { formatDateTime } from '../utils/password';

export default function Admin({ onNotify }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAllUsers();
      setUsers(res.users || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserRole(id, role);
      onNotify(`Role updated to ${role}`);
      await loadUsers();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  const handleDelete = async (id, email) => {
    if (!window.confirm(`Remove user ${email}?`)) return;
    try {
      await adminDeleteUser(id);
      onNotify('User removed');
      await loadUsers();
    } catch (err) {
      onNotify(err.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="animate-glass-in flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[30px]">
            User directory
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Admin-only route protected by JWT verification and role-based access control.
          </p>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="glass-btn-soft inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error ? (
        <div
          className="mt-5 flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--err-bg)',
            borderColor: 'var(--err-border)',
            color: 'var(--err-ink)',
          }}
        >
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      ) : null}

      <div className="animate-glass-delay-1 glass-panel mt-6 overflow-hidden rounded-[30px]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
            Loading accounts...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-black/[0.07] bg-[var(--glass-bg-subtle)] text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] dark:border-white/[0.08]">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Last login</th>
                  <th className="px-5 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <tr
                      key={u._id}
                      className="transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-[var(--ink)]">
                          {u.name}{' '}
                          {isSelf ? (
                            <span className="text-xs text-[var(--ink-muted)]">(you)</span>
                          ) : null}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">{u.email}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="glass-input rounded-xl px-2.5 py-1 text-xs font-medium disabled:opacity-55"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--ink-muted)]">
                        {formatDateTime(u.lastLoginAt)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--ink-muted)]">
                        {formatDateTime(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleDelete(u._id, u.email)}
                          title={isSelf ? 'Use Settings to delete yourself' : 'Delete user'}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-all hover:bg-[var(--err-bg)] hover:text-[var(--err-ink)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
