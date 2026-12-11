import { useState } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { cx } from '../../utils/helpers';

/**
 * Form field wrapper with label, error text and optional
 * show/hide password toggle.
 */
export default function FormField({
  label,
  error,
  children,
  hint,
  className = '',
  htmlFor,
  required = false,
}) {
  return (
    <div className={cx('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-rose-500">
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Text/email/number input with error styling. */
export function Input({ error, className = '', ...props }) {
  return <input className={cx('input', error && 'input-error', className)} aria-invalid={Boolean(error)} {...props} />;
}

/** Textarea with error styling. */
export function Textarea({ error, className = '', ...props }) {
  return <textarea className={cx('input min-h-[110px] resize-y', error && 'input-error', className)} {...props} />;
}

/** Select with error styling. */
export function Select({ error, className = '', children, ...props }) {
  return (
    <select className={cx('input appearance-none bg-[length:14px] pr-9', error && 'input-error', className)} {...props}>
      {children}
    </select>
  );
}

/** Password input with show/hide toggle. */
export function PasswordInput({ error, className = '', ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={cx('input pr-12', error && 'input-error', className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-violet-600 dark:hover:text-violet-400"
        tabIndex={-1}
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
