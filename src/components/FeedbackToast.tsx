import { CheckCircle2, X } from 'lucide-react';

interface FeedbackToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function FeedbackToast({ message, onDismiss }: FeedbackToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-ink text-white rounded-lg px-4 py-3 shadow-lg flex items-center gap-3 animate-settle"
    >
      <CheckCircle2 className="w-4 h-4 text-maroon-200 shrink-0" />
      <span className="text-sm leading-snug">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 text-white/70 hover:text-white transition-colors p-0.5 rounded shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
