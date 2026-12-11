import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Users, Tag, ArrowRight } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { Badge } from './UI';
import { formatDate, formatTime, countdown, cx } from '../../utils/helpers';

/** Event card used on Events page & dashboards. */
export default function EventCard({ event, club, registered = false, onToggleRegister, index = 0, compact = false }) {
  const spotsLeft = Math.max((event.capacity || 0) - (event.registeredUserIds?.length || 0), 0);
  const full = spotsLeft <= 0 && !registered;

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
      style={{ animationDelay: `${Math.min(index * 70, 490)}ms` }}
    >
      <div className={cx('relative overflow-hidden', compact ? 'h-36' : 'h-48')}>
        <ImageWithFallback
          src={event.banner}
          alt={event.title}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          gradient="from-violet-600 via-indigo-600 to-blue-600"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

        {/* Date chip */}
        <div className="absolute left-4 top-4 flex w-14 flex-col items-center rounded-2xl bg-white/95 px-2 py-1.5 text-center shadow-lg backdrop-blur dark:bg-slate-950/90">
          <span className="font-display text-lg font-extrabold leading-none text-violet-600 dark:text-violet-400">
            {new Date(`${event.date}T12:00:00`).getDate()}
          </span>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {formatDate(`${event.date}T12:00:00`, { month: 'short' })}
          </span>
        </div>

        {registered && (
          <div className="absolute right-3 top-3">
            <Badge tone="green">✓ Registered</Badge>
          </div>
        )}

        <div className="absolute bottom-3 left-4 right-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
            {club?.name || 'Club Connect'}
          </p>
          <h3 className="line-clamp-1 font-display text-base font-extrabold text-white drop-shadow sm:text-lg">
            {event.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={14} className="text-violet-500" /> {formatDate(event.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={14} className="text-blue-500" /> {formatTime(event.time)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="text-rose-500" /> {event.venue}
          </span>
        </div>

        {!compact && (
          <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {event.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Users size={14} className="text-emerald-500" />
              {event.registeredUserIds?.length || 0}/{event.capacity}
            </span>
            {event.fee > 0 && (
              <span className="flex items-center gap-1">
                <Tag size={14} className="text-amber-500" /> ₹{event.fee}
              </span>
            )}
            <Badge tone={full ? 'rose' : 'violet'} className="!normal-case">
              {countdown(`${event.date}T${event.time || '10:00'}`)}
            </Badge>
          </div>

          {onToggleRegister ? (
            <button
              onClick={() => onToggleRegister(event.id)}
              disabled={full}
              className={cx(
                'rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200',
                registered
                  ? 'border border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0',
              )}
            >
              {full ? 'Slots full' : registered ? 'Cancel' : 'Register'}
            </button>
          ) : (
            <Link
              to={`/events?highlight=${event.id}`}
              className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400"
            >
              Details <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
