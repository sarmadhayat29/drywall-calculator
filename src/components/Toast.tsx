import{ useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onDone: () => void;
}

export function Toast({ message, type = 'success', onDone }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 2800);
    return () => clearTimeout(t);
  }, [onDone]);

  const colors =
    type === 'error'   ? 'bg-red-600 border-red-500' :
    type === 'info'    ? 'bg-blue-600 border-blue-500' :
                         'bg-emerald-600 border-emerald-500';

  const icon =
    type === 'error' ? '✕' :
    type === 'info'  ? 'ℹ' : '✓';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border text-white text-sm font-medium shadow-2xl animate-fade-in ${colors}`}
    >
      <span className="text-base font-bold">{icon}</span>
      {message}
    </div>
  );
}
