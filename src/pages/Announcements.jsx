import { useEffect, useMemo, useState } from 'react';
import { Megaphone, Search, CalendarClock, AlertTriangle, Info, Newspaper } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import AnnouncementCard from '../components/common/AnnouncementCard';
import { EmptyState } from '../components/common/UI';
import { CardSkeleton } from '../components/common/Loader';
import { cx } from '../utils/helpers';

const TYPE_TABS = [
  { id: 'all', label: 'All', icon: Newspaper },
  { id: 'meeting', label: 'Meetings', icon: CalendarClock },
  { id: 'update', label: 'Updates', icon: Info },
  { id: 'urgent', label: 'Urgent', icon: AlertTriangle },
  { id: 'general', label: 'General', icon: Megaphone },
];

export default function Announcements() {
  const { announcements, clubs, myManagedClubs, deleteAnnouncement, togglePinAnnouncement } = useData();
  const { currentUser } = useAuth();

  const [type, setType] = useState('all');
  const [clubFilter, setClubFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);

  const clubById = useMemo(() => Object.fromEntries(clubs.map((c) => [c.id, c])), [clubs]);
  const managedIds = useMemo(() => new Set(myManagedClubs.map((c) => c.id)), [myManagedClubs]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements
      .filter((a) => type === 'all' || a.type === type)
      .filter((a) => clubFilter === 'all' || a.clubId === clubFilter)
      .filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.body.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [announcements, type, clubFilter, query]);

  const counts = useMemo(() => {
    const c = { all: announcements.length };
    announcements.forEach((a) => {
      c[a.type] = (c[a.type] || 0) + 1;
    });
    return c;
  }, [announcements]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-0 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="container-x relative py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            <Megaphone size={12} /> Live from clubs
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Announcements
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
            Meeting calls, schedule changes, urgent notices and wins — straight from club heads to you.
          </p>

          <div className="relative mt-6 max-w-lg">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements…"
              aria-label="Search announcements"
              className="input !rounded-2xl !py-3.5 pl-11"
            />
          </div>
        </div>
      </section>

      <div className="container-x py-10">
        {/* Tabs + club filter */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {TYPE_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setType(id)}
                className={cx(
                  'flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold transition-all duration-200',
                  type === id
                    ? 'border-transparent bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                )}
              >
                <Icon size={14} /> {label}
                <span
                  className={cx(
                    'rounded-full px-1.5 text-[10px] font-extrabold',
                    type === id ? 'bg-white/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                  )}
                >
                  {counts[id] || 0}
                </span>
              </button>
            ))}
          </div>

          <select
            value={clubFilter}
            onChange={(e) => setClubFilter(e.target.value)}
            aria-label="Filter by club"
            className="input max-w-xs !rounded-xl font-semibold"
          >
            <option value="all">All clubs &amp; campus-wide</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* List */}
        {loading ? (
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Nothing here yet"
            message="No announcements match your filters — try another type or club."
            action={
              <button
                onClick={() => {
                  setType('all');
                  setClubFilter('all');
                  setQuery('');
                }}
                className="btn-primary"
              >
                Reset filters
              </button>
            }
            className="mt-7"
          />
        ) : (
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            {list.map((ann, i) => {
              const club = ann.clubId === 'all' ? null : clubById[ann.clubId];
              const canManage =
                ann.clubId === 'all'
                  ? currentUser?.role === 'admin'
                  : managedIds.has(ann.clubId) || currentUser?.role === 'admin';
              return (
                <AnnouncementCard
                  key={ann.id}
                  announcement={ann}
                  clubName={club?.name || 'Campus-wide'}
                  index={i}
                  canDelete={canManage}
                  onDelete={deleteAnnouncement}
                  onTogglePin={canManage ? togglePinAnnouncement : undefined}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
