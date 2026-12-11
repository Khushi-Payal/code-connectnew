import { Sparkles } from 'lucide-react';
import { cx } from '../../utils/helpers';

/** Friendly empty-state block. */
export function EmptyState({ icon: Icon = Sparkles, title, message, action, className = '' }) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/60 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/40',
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 text-violet-600 dark:from-violet-500/15 dark:to-blue-500/15 dark:text-violet-300">
        <Icon size={26} />
      </div>
      <h3 className="font-display text-base font-bold text-slate-800 dark:text-slate-100">{title}</h3>
      {message && (
        <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Section heading used across pages. */
export function SectionHeading({ eyebrow, title, subtitle, center = false, className = '' }) {
  return (
    <div className={cx('mb-8 max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">{subtitle}</p>}
    </div>
  );
}

/** Small pill badge. */
export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    violet: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    rose: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    gradient: 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/20',
  };
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
        tones[tone] || tones.slate,
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Stat card used on dashboards. */
export function StatCard({ icon: Icon, label, value, hint, tone = 'violet', className = '' }) {
  const tones = {
    violet: 'from-violet-500 to-indigo-500 shadow-violet-500/25',
    blue: 'from-blue-500 to-cyan-500 shadow-blue-500/25',
    green: 'from-emerald-500 to-teal-500 shadow-emerald-500/25',
    amber: 'from-amber-500 to-orange-500 shadow-amber-500/25',
    rose: 'from-rose-500 to-pink-500 shadow-rose-500/25',
  };
  return (
    <div
      className={cx(
        'group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      <div
        className={cx(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover:scale-110',
          tones[tone],
        )}
      >
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
        <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
        {hint && <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
    </div>
  );
}
