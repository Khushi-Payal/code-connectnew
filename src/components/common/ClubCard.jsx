import { Link } from 'react-router-dom';
import { Users, MapPin, ArrowUpRight, Sparkles } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { Badge } from './UI';
import { cx, gradientStyle } from '../../utils/helpers';

export const CATEGORY_META = {
  coding: { label: 'Coding', tone: 'violet', emoji: '💻' },
  robotics: { label: 'Robotics', tone: 'blue', emoji: '🤖' },
  sports: { label: 'Sports', tone: 'green', emoji: '⚽' },
  music: { label: 'Music', tone: 'rose', emoji: '🎵' },
  dance: { label: 'Dance', tone: 'amber', emoji: '💃' },
  photography: { label: 'Photography', tone: 'slate', emoji: '📷' },
  drama: { label: 'Drama', tone: 'violet', emoji: '🎭' },
  cultural: { label: 'Cultural', tone: 'amber', emoji: '🎉' },
  literary: { label: 'Literary', tone: 'blue', emoji: '📖' },
  other: { label: 'Other', tone: 'slate', emoji: '✨' },
};

export function categoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.other;
}

/** Explore / grid card for a club. */
export default function ClubCard({ club, memberCount = 0, index = 0 }) {
  const meta = categoryMeta(club.category);

  return (
    <Link
      to={`/clubs/${club.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
      style={{ animationDelay: `${Math.min(index * 60, 480)}ms` }}
    >
      <div className="relative h-44 overflow-hidden">
        <ImageWithFallback
          src={club.image}
          alt={club.name}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <Badge tone={meta.tone}>
            {meta.emoji} {meta.label}
          </Badge>
          {club.featured && (
            <Badge tone="gradient">
              <Sparkles size={10} /> Featured
            </Badge>
          )}
        </div>
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="font-display text-lg font-extrabold text-white drop-shadow">{club.name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">{club.tagline}</p>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {club.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Users size={14} className="text-violet-500" /> {memberCount} members
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="text-blue-500" /> {club.location}
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 transition group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-blue-600 group-hover:text-white dark:bg-slate-800">
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Compact horizontal club row (used in dashboards). */
export function ClubRow({ club, memberCount = 0, action, className = '' }) {
  const meta = categoryMeta(club.category);
  return (
    <div
      className={cx(
        'flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:shadow-card dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      <ImageWithFallback
        src={club.image}
        alt={club.name}
        className="h-12 w-12 shrink-0 rounded-xl"
        imgClassName="h-full w-full rounded-xl object-cover"
        gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
      />
      <div className="min-w-0 flex-1">
        <Link to={`/clubs/${club.id}`} className="block truncate text-sm font-bold text-slate-800 hover:text-violet-600 dark:text-slate-100 dark:hover:text-violet-400">
          {club.name}
        </Link>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          {meta.emoji} {meta.label} · {memberCount} members
        </p>
      </div>
      {action}
    </div>
  );
}
