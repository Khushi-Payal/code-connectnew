import { cx } from '../../utils/helpers';

/** Full-screen splash shown while the app hydrates. */
export function BootSplash() {
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white dark:bg-slate-950">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-2xl border-[3px] border-violet-200 border-t-violet-600 dark:border-slate-700 dark:border-t-violet-500" />
        <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-violet-600 dark:text-violet-400">
          CC
        </span>
      </div>
      <p className="mt-5 animate-pulse text-sm font-semibold text-slate-500 dark:text-slate-400">
        Loading Club Connect…
      </p>
    </div>
  );
}

/** Inline spinner. */
export function Spinner({ size = 20, className = '' }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cx(
        'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}

/** Button loading state. */
export function ButtonLoader({ label = 'Please wait…' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Spinner size={16} />
      {label}
    </span>
  );
}

/** Page-level centered loader. */
export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 animate-spin rounded-2xl border-[3px] border-violet-200 border-t-violet-600 dark:border-slate-700 dark:border-t-violet-500" />
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

/** Skeleton block with shimmer. */
export function Skeleton({ className = '' }) {
  return <div className={cx('skeleton rounded-xl', className)} />;
}

/** Card-shaped skeleton used on list pages while data "loads". */
export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
