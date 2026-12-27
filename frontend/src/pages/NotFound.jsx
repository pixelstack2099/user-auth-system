import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="animate-glass-in mx-auto max-w-md px-4 py-24 text-center">
      <div className="glass-panel rounded-[32px] p-9">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          The route you visited doesn&apos;t exist.
        </p>
        <Link
          to="/"
          className="glass-btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Go home
        </Link>
      </div>
    </div>
  );
}
