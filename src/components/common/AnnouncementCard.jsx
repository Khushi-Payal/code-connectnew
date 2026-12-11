import {
  Pin,
  Megaphone,
  CalendarClock,
  AlertTriangle,
  Info,
  Trash2,
  Users,
} from 'lucide-react';
import { Badge } from './UI';
import { timeAgo, cx } from '../../utils/helpers';

const TYPE_META = {
  meeting: { label: 'Meeting', tone: 'violet', Icon: CalendarClock },
  update: { label: 'Update', tone: 'blue', Icon: Info },
  urgent: { label: 'Urgent', tone: 'rose', Icon: AlertTriangle },
  general: { label: 'General', tone: 'amber', Icon: Megaphone },
};

export default function AnnouncementCard({
  announcement,
  clubName,
  canDelete = false,
  onDelete,
  onTogglePin,
  index = 0,
}) {
  const meta = TYPE_META[announcement.type] || TYPE_META.general;
  const Icon = meta.Icon;

  return (
    <article
      className={cx(
        'group relative overflow-hidden rounded-3xl border bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft dark:bg-slate-900 animate-fade-in-up',
        announcement.pinned
          ? 'border-violet-300 ring-1 ring-violet-200 dark:border-violet-600/50 dark:ring-violet-500/20'
          : 'border-slate-200/80 dark:border-slate-800',
      )}
      style={{ animationDelay: `${Math.min(index * 60, 480)}ms` }}
    >
      {announcement.pinned && (
        <span className="absolute right-0 top-0 flex items-center gap-1 rounded-bl-2xl bg-gradient-to-r from-violet-600 to-blue-600 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
          <Pin size={10} /> Pinned
        </span>
      )}

      <div className="flex items-start gap-3.5">
        <div
          className={cx(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
            announcement.type === 'urgent'
              ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
              : 'bg-gradient-to-br from-violet-100 to-blue-100 text-violet-600 dark:from-violet-500/20 dark:to-blue-500/20 dark:text-violet-300',
          )}
        >
          <Icon size={19} />
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {clubName && (
              <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <Users size={11} /> {clubName}
              </span>
            )}
          </div>

          <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
            {announcement.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {announcement.body}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              {announcement.author} · {timeAgo(announcement.createdAt)}
            </p>
            <div className="flex items-center gap-1.5">
              {onTogglePin && (
                <button
                  onClick={() => onTogglePin(announcement.id)}
                  className={cx(
                    'rounded-lg p-1.5 transition',
                    announcement.pinned
                      ? 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-violet-600 dark:hover:bg-slate-800',
                  )}
                  aria-label={announcement.pinned ? 'Unpin announcement' : 'Pin announcement'}
                  title={announcement.pinned ? 'Unpin' : 'Pin'}
                >
                  <Pin size={15} />
                </button>
              )}
              {canDelete && onDelete && (
                <button
                  onClick={() => onDelete(announcement.id)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  aria-label="Delete announcement"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
