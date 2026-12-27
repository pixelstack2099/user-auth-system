import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isPasswordValid } from '../utils/password';
import PasswordField from '../components/PasswordField';
import PasswordStrength from '../components/PasswordStrength';

export default function Register({ onNotify }) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isPasswordValid(password)) {
      setError('Please meet all password strength requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      onNotify('Account created! Welcome aboard.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col justify-center px-4 py-10">
      <div className="animate-glass-in glass-panel rounded-[34px] p-7 sm:p-9">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.65)]">
          <UserPlus className="h-6 w-6" />
        </div>

        <h1 className="mt-5 text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink)]">
          Create account
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">Get started in seconds.</p>

        {error ? (
          <div
            role="alert"
            className="animate-glass-in mt-5 flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--err-bg)',
              borderColor: 'var(--err-border)',
              color: 'var(--err-ink)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]"
            >
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Your Name"
              className="glass-input w-full rounded-2xl px-4 py-2.5 text-sm placeholder:text-[var(--ink-muted)]/75"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-[12px] font-medium text-[var(--ink-muted)]"
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="you@example.com"
              className="glass-input w-full rounded-2xl px-4 py-2.5 text-sm placeholder:text-[var(--ink-muted)]/75"
            />
          </div>

          <div>
            <PasswordField
              id="register-password"
              label="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Create a strong password"
              autoComplete="new-password"
            />
            <PasswordStrength password={password} />
          </div>

          <PasswordField
            id="register-confirm"
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError('');
            }}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={submitting}
            className="glass-btn-primary mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium disabled:opacity-60"
          >
            <span>{submitting ? 'Creating account...' : 'Create account'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
