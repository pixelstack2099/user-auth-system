import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword, deleteAccount } from '../services/authApi';
import { isPasswordValid } from '../utils/password';
import PasswordField from '../components/PasswordField';
import PasswordStrength from '../components/PasswordStrength';

export default function Settings({ onNotify }) {
  const { user, setUser, refreshSession, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteErr, setDeleteErr] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileErr('');
    if (name.trim().length < 2) {
      setProfileErr('Name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await updateProfile({ name: name.trim(), bio: bio.trim() });
      setUser(res.user);
      onNotify('Profile saved');
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwErr('');
    if (!currentPassword || !newPassword) {
      setPwErr('Fill in both password fields.');
      return;
    }
    if (!isPasswordValid(newPassword)) {
      setPwErr('New password must meet all strength rules.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr('New passwords do not match.');
      return;
    }

    setSavingPw(true);
    try {
      await changePassword({ currentPassword, newPassword });
      await refreshSession();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password updated & session rotated');
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteErr('');
    if (!deletePassword) {
      setDeleteErr('Enter your current password to confirm deletion.');
      return;
    }
    setDeleting(true);
    try {
      await deleteAccount(deletePassword);
      await logout();
      onNotify('Account deleted permanently');
      navigate('/register', { replace: true });
    } catch (err) {
      setDeleteErr(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
      <div className="animate-glass-in">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink)] sm:text-[30px]">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Manage your profile, password security, and account lifecycle.
        </p>
      </div>

      {/* Profile */}
      <section className="animate-glass-in glass-panel rounded-[30px] p-6 sm:p-7">
        <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
          Profile details
        </h2>

        {profileErr ? (
          <div
            className="mt-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--err-bg)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-ink)',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {profileErr}
          </div>
        ) : null}

        <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
              Full name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
              Email (read-only)
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="glass-input w-full rounded-2xl px-4 py-2.5 text-sm opacity-65"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]">
              Bio
            </label>
            <textarea
              rows={3}
              maxLength={240}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short note about yourself..."
              className="glass-input w-full resize-none rounded-2xl px-4 py-2.5 text-sm placeholder:text-[var(--ink-muted)]/75"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="glass-btn-primary cursor-pointer rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-55"
            >
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="animate-glass-delay-1 glass-panel rounded-[30px] p-6 sm:p-7">
        <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
          Change password
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Updating your password issues a fresh JWT and invalidates older sessions.
        </p>

        {pwErr ? (
          <div
            className="mt-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--err-bg)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-ink)',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {pwErr}
          </div>
        ) : null}

        <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
          <PasswordField
            id="current-pw"
            label="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <div>
            <PasswordField
              id="new-pw"
              label="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
            />
            <PasswordStrength password={newPassword} />
          </div>
          <PasswordField
            id="confirm-pw"
            label="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPw}
              className="glass-btn-primary cursor-pointer rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-55"
            >
              {savingPw ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </section>

      {/* Danger Zone */}
      <section
        className="animate-glass-delay-2 glass-panel rounded-[30px] p-6 sm:p-7"
        style={{ backgroundColor: 'var(--err-bg)', borderColor: 'var(--err-border)' }}
      >
        <h2
          className="text-[17px] font-semibold tracking-[-0.015em]"
          style={{ color: 'var(--err-ink)' }}
        >
          Delete account
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          This permanently removes your account from MongoDB. Enter your password to confirm.
        </p>

        {deleteErr ? (
          <p className="mt-3 text-xs font-medium" style={{ color: 'var(--err-ink)' }}>
            {deleteErr}
          </p>
        ) : null}

        <form
          onSubmit={handleDeleteAccount}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <PasswordField
              id="delete-pw"
              label="Confirm password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={deleting}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#8c322a] px-5 py-2.5 text-sm font-medium text-[#fff4f2] shadow-md transition-all hover:brightness-105 active:scale-[0.97] disabled:opacity-55"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? 'Deleting...' : 'Delete account'}
          </button>
        </form>
      </section>
    </div>
  );
}
