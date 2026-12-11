import { createContext, useContext, useCallback, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { uid, cx } from '../utils/helpers';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const STYLES = {
  success: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30',
  error: 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30',
  warning: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30',
  info: 'text-violet-500 bg-violet-50 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/30',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    (type, message, title) => {
      const id = uid('toast');
      const toast = { id, type, message, title };
      setToasts((list) => [...list, toast].slice(-4));
      timers.current[id] = setTimeout(() => dismiss(id), 4200);
      return id;
    },
    [dismiss],
  );

  const toast = useMemo(
    () => ({
      success: (msg, title) => push('success', msg, title),
      error: (msg, title) => push('error', msg, title),
      warning: (msg, title) => push('warning', msg, title),
      info: (msg, title) => push('info', msg, title),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast viewport */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-center gap-2.5 sm:inset-x-auto sm:right-4 sm:top-4 sm:items-end"
      >
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || ICONS.info;
          return (
            <div
              key={t.id}
              role="status"
              className={cx(
                'pointer-events-auto flex w-full max-w-sm animate-slide-in-right items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur',
                'bg-white/95 dark:bg-slate-900/95',
                STYLES[t.type],
              )}
            >
              <span className="mt-0.5 shrink-0">
                <Icon size={19} />
              </span>
              <div className="min-w-0 flex-1">
                {t.title && (
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{t.title}</p>
                )}
                <p className="text-sm text-slate-600 dark:text-slate-300">{t.message}</p>
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
