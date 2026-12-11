import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarRange, Ticket, History, CalendarCheck2, Search, PartyPopper } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EventCard from '../components/common/EventCard';
import { SectionHeading, EmptyState, Badge } from '../components/common/UI';
import { CardSkeleton } from '../components/common/Loader';
import { cx } from '../utils/helpers';

const FILTERS = [
  { id: 'upcoming', label: 'Upcoming', icon: CalendarRange },
  { id: 'mine', label: 'My registrations', icon: Ticket },
  { id: 'past', label: 'Past events', icon: History },
];

export default function Events() {
  const { clubs, events, upcomingEvents, pastEvents, toggleRegistration, memberCount } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [filter, setFilter] = useState('upcoming');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, []);

  // Deep-link support (e.g. from club page): /events?highlight=evt_1
  const highlight = searchParams.get('highlight');

  const clubById = useMemo(() => Object.fromEntries(clubs.map((c) => [c.id, c])), [clubs]);

  const list = useMemo(() => {
    let base = filter === 'upcoming' ? upcomingEvents : filter === 'past' ? pastEvents : events;
    if (filter === 'mine') {
      base = events
        .filter((e) => e.registeredUserIds?.includes(currentUser?.id))
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (clubById[e.clubId]?.name || '').toLowerCase().includes(q),
      );
    }
    return base;
  }, [filter, upcomingEvents, pastEvents, events, currentUser, query, clubById]);

  const handleToggle = (eventId) => {
    if (!currentUser) {
      toast.warning('Log in to register for events.', 'Login required');
      return;
    }
    const event = events.find((e) => e.id === eventId);
    const res = toggleRegistration(eventId);
    if (res?.ok) {
      if (res.registered) toast.success(`See you at ${event.title}!`, 'Registered');
      else toast.info('Your seat has been released.', 'Registration cancelled');
    } else if (res?.error) {
      toast.warning(res.error, 'Cannot register');
    }
  };

  const totalRegistrations = currentUser
    ? events.filter((e) => e.registeredUserIds?.includes(currentUser.id)).length
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-950">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="container-x relative py-14 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-200 backdrop-blur">
            <PartyPopper size={12} /> {upcomingEvents.length} upcoming · {pastEvents.length} completed
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Events &amp; experiences
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Hackathons, matches, mics and showcases — register in one tap and get reminders straight
            to your dashboard.
          </p>

          <div className="mt-7 flex max-w-lg items-center gap-3">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events, venues, clubs…"
                aria-label="Search events"
                className="input !rounded-2xl !border-white/15 !bg-white/10 !py-3.5 pl-11 text-white placeholder-slate-400 backdrop-blur focus:!bg-white/15"
              />
            </div>
            {currentUser && (
              <div className="hidden shrink-0 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur sm:block">
                <p className="font-display text-lg font-extrabold text-white">{totalRegistrations}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Registered</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container-x py-10">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={cx(
                'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all duration-200',
                filter === id
                  ? 'border-transparent bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-violet-600',
              )}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={filter === 'mine' ? Ticket : CalendarCheck2}
            title={
              filter === 'mine'
                ? 'No registrations yet'
                : filter === 'past'
                  ? 'No past events yet'
                  : 'No upcoming events'
            }
            message={
              filter === 'mine'
                ? 'Register for an upcoming event and it will appear here.'
                : 'Check back soon — clubs publish new events every week.'
            }
            action={
              filter !== 'upcoming' ? (
                <button onClick={() => setFilter('upcoming')} className="btn-primary">
                  Browse upcoming events
                </button>
              ) : (
                <button onClick={() => setQuery('')} className="btn-secondary">
                  Clear search
                </button>
              )
            }
            className="mt-7"
          />
        ) : (
          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((event, i) => {
              const club = clubById[event.clubId];
              const isPast = filter === 'past';
              const registered = Boolean(currentUser && event.registeredUserIds?.includes(currentUser.id));
              return (
                <div key={event.id} className={cx(highlight === event.id && 'rounded-3xl ring-2 ring-violet-500/60')}>
                  <EventCard
                    event={event}
                    club={club}
                    index={i}
                    registered={registered}
                    onToggleRegister={isPast ? undefined : handleToggle}
                  />
                  {isPast && (
                    <div className="-mt-8 flex justify-center">
                      <Badge tone="slate" className="shadow">
                        Event completed
                      </Badge>
                    </div>
                  )}
                  {club && (
                    <p className="mt-2 text-center text-[11px] font-semibold text-slate-400">
                      {club.name} · {memberCount(club)} members
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
