import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES, getPasswordScore } from '../utils/password';

export default function PasswordStrength({ password }) {
  if (!password) return null;
  const score = getPasswordScore(password);

  const label = score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  const barColor =
    score <= 1
      ? 'bg-[#c15b52] dark:bg-[#f0a29a]'
      : score === 2
        ? 'bg-[#b88b37] dark:bg-[#e5c98a]'
        : score === 3
          ? 'bg-[#4f84ba] dark:bg-[#8ec0f5]'
          : 'bg-[#2f7a50] dark:bg-[#7dd19d]';

  return (
    <div className="animate-glass-in glass-pill mt-2.5 space-y-2 rounded-2xl bg-[var(--glass-bg-subtle)] p-3.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--ink-muted)]">Password strength</span>
        <span className="font-semibold text-[var(--ink)]">{label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step <= score ? barColor : 'bg-black/10 dark:bg-white/12'
            }`}
          />
        ))}
      </div>
      <ul className="grid gap-1 pt-0.5 text-[11px] sm:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const passed = rule.test(password);
          return (
            <li
              key={rule.id}
              className="flex items-center gap-1.5 transition-colors duration-200"
              style={{ color: passed ? 'var(--ok-ink)' : 'var(--ink-muted)' }}
            >
              {passed ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Circle className="h-3 w-3 shrink-0 opacity-45" />
              )}
              <span>{rule.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
