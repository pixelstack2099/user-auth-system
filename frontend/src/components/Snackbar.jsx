import { X } from 'lucide-react';

export default function Snackbar({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-snack-in glass-nav flex items-center justify-between gap-3 rounded-full px-5 py-2.5 text-sm font-medium"
          style={
            toast.type === 'error'
              ? { backgroundColor: 'var(--err-bg)', color: 'var(--err-ink)', borderColor: 'var(--err-border)' }
              : { color: 'var(--ink)' }
          }
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss"
            className="cursor-pointer rounded-full p-0.5 opacity-65 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
