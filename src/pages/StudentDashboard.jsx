import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CalendarDays,
  Megaphone,
  Clock,
  ArrowRight,
  CheckCircle2,
  Bell,
  Send,
  LayoutDashboard,
  PartyPopper,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ClubRow } from '../components/common/ClubCard';
import EventCard from '../components/common/EventCard';
import AnnouncementCard from '../components/common/AnnouncementCard';
import { StatCard, Badge, EmptyState, SectionHeading } from '../components/common/UI';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { PageLoader } from '../components/common/Loader';
import { timeAgo, formatDate, initials } from '../utils/helpers';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const toast = useToast();
  const {
    myClubs,
    myMemberships,
    myPendingApplications,
    myNotifications,
    upcomingEvents,
    announcements,
    clubs,
    getClub,
    memberCount,
    markNotificationRead,
    markAllNotificationsRead,
    unreadCount,
    toggleRegistration,
  } = useData();

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const registeredEvents = useMemo(
    () =>
      upcomingEvents
        .filter((e) => e.registeredUserIds?.includes(currentUser?.id))
        .slice(0, 3),
    [upcomingEvents, currentUser],
  );

  const relevantEvents = registeredEvents.length
    ? registeredEvents
    : upcomingEvents.slice(0, 3);

  const relevantAnnouncements = useMemo(() => {
    const clubIds = new Set(myClubs.map((c) => c.id));
    return announcements
      .filter((a) => a.clubId === 'all' || clubIds.has(a.clubId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
  }, [announcements, myClubs]);

  const handleRegister = (eventId) => {
    const event = upcomingEvents.find((e) => e.id === eventId);
    const res = toggleRegistration(eventId);
    if (res?.ok && event) {
      if (res.registered) toast.success(`See you at ${event.title}!`, 'Registered');
      else toast.info('Your seat has been released.', 'Registration cancelled');
    }
  };

  if (loading) return <PageLoader label="Preparing your dashboard…" />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700">
        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="container-x relative flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
          <div className="flex items-center gap-4">
            <ImageWithFallback
              src={currentUser.avatar}
              alt={currentUser.fullName}
              className="h-16 w-16 shrink-0 rounded-2xl border-2 border-white/40 shadow-xl"
              imgClassName="h-full w-full rounded-2xl object-cover"
              gradient="from-white/30 to-white/10"
            >
              <span className="flex h-full w-full items-center justify-center font-display text-xl font-extrabold text-white">
                {initials(currentUser.fullName)}
              </span>
            </ImageWithFallback>
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-200">
                <Sparkles size={13} /> {greeting}
              </p>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {currentUser.fullName} 👋
              </h1>
              <p className="mt-1 text-sm text-violet-100">
                {currentUser.department} · {currentUser.year} · {currentUser.studentId}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/clubs" className="btn !bg-white !text-violet-700 hover:!bg-violet-50 shadow-xl">
              Explore clubs <ArrowRight size={16} />
            </Link>
            <Link
              to="/events"
              className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20"
            >
              <CalendarDays size={16} /> Browse events
            </Link>
          </div>
        </div>
      </section>

      <div className="container-x py-8">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={LayoutDashboard} label="Joined clubs" value={myClubs.length} hint="Active memberships" tone="violet" />
          <StatCard icon={Clock} label="Pending applications" value={myPendingApplications.length} hint="Awaiting review" tone="amber" />
          <StatCard icon={CalendarDays} label="Upcoming events" value={relevantEvents.length} hint="On your radar" tone="blue" />
          <StatCard icon={Bell} label="Unread notifications" value={unreadCount} hint="Tap the bell above" tone="rose" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Left column */}
          <div className="space-y-8 lg:col-span-2">
            {/* Joined clubs */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  <CheckCircle2 size={18} className="text-emerald-500" /> My clubs
                </h2>
                <Link to="/my-clubs" className="flex items-center gap-1 text-sm font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              {myClubs.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="You haven't joined a club yet"
                  message="Explore clubs and send your first application — approvals usually take a day."
                  action={
                    <Link to="/clubs" className="btn-primary">
                      Explore clubs
                    </Link>
                  }
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {myClubs.slice(0, 4).map((club) => (
                    <ClubRow
                      key={club.id}
                      club={club}
                      memberCount={memberCount(club)}
                      action={
                        <Link to={`/clubs/${club.id}`} className="btn-ghost !px-2.5 !py-1.5 !text-xs">
                          Open <ArrowRight size={13} />
                        </Link>
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Pending applications */}
            {myPendingApplications.length > 0 && (
              <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-500/25 dark:bg-amber-500/5">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-amber-800 dark:text-amber-300">
                  <Clock size={17} /> Pending applications ({myPendingApplications.length})
                </h2>
                <div className="mt-4 space-y-2.5">
                  {myPendingApplications.map((row) => {
                    const club = getClub(row.clubId);
                    return (
                      <div
                        key={row.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/70 bg-white p-3.5 shadow-sm dark:border-amber-500/20 dark:bg-slate-900"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                            {club?.name || 'Club'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Applied {timeAgo(row.appliedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone="amber">In review</Badge>
                          <Link to={`/clubs/${row.clubId}`} className="text-xs font-bold text-violet-600 hover:underline">
                            View club
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Events */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  <PartyPopper size={18} className="text-violet-500" /> {registeredEvents.length ? 'Your upcoming events' : 'Upcoming events'}
                </h2>
                <Link to="/events" className="flex items-center gap-1 text-sm font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                  All events <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {relevantEvents.map((event, i) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    club={clubs.find((c) => c.id === event.clubId)}
                    compact
                    index={i}
                    registered={Boolean(currentUser && event.registeredUserIds?.includes(currentUser.id))}
                    onToggleRegister={handleRegister}
                  />
                ))}
                {relevantEvents.length === 0 && (
                  <div className="sm:col-span-2">
                    <EmptyState icon={CalendarDays} title="No upcoming events" message="Check the events page for the full calendar." />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-8">
            {/* Announcements */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  <Megaphone size={18} className="text-blue-500" /> Announcements
                </h2>
                <Link to="/announcements" className="text-sm font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                  See all
                </Link>
              </div>
              <div className="space-y-4">
                {relevantAnnouncements.slice(0, 3).map((ann, i) => (
                  <AnnouncementCard
                    key={ann.id}
                    announcement={ann}
                    clubName={ann.clubId === 'all' ? 'Campus-wide' : getClub(ann.clubId)?.name}
                    index={i}
                  />
                ))}
                {relevantAnnouncements.length === 0 && (
                  <EmptyState icon={Megaphone} title="No announcements" message="Join a club to see its updates here." />
                )}
              </div>
            </section>

            {/* Notifications */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                  <Bell size={17} className="text-rose-500" /> Notifications
                </h2>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="mt-4 max-h-80 space-y-1 overflow-y-auto scrollbar-thin">
                {myNotifications.slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => markNotificationRead(n.id)}
                    className={cnBlock(n.read)}
                  >
                    <span
                      className={cnDot(n.read)}
                    />
                    <span className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {n.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {n.message}
                      </span>
                      <span className="mt-1 block text-[10px] font-semibold uppercase text-slate-400">
                        {timeAgo(n.createdAt)}
                      </span>
                    </span>
                  </button>
                ))}
                {myNotifications.length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-400">All quiet — no notifications yet.</p>
                )}
              </div>
            </section>

            {/* Quick actions */}
            <section className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-5 text-white shadow-xl shadow-violet-600/25">
              <h2 className="font-display text-base font-extrabold">Quick actions</h2>
              <div className="mt-4 space-y-2.5">
                <Link to="/clubs" className="flex items-center justify-between rounded-xl bg-white/15 px-4 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/25">
                  Apply to a new club <Send size={15} />
                </Link>
                <Link to="/profile" className="flex items-center justify-between rounded-xl bg-white/15 px-4 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/25">
                  Complete your profile <ArrowRight size={15} />
                </Link>
                <Link to="/announcements" className="flex items-center justify-between rounded-xl bg-white/15 px-4 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/25">
                  Read announcements <Megaphone size={15} />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function cnBlock(read) {
  return `flex w-full gap-2.5 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
    read ? '' : 'bg-violet-50/70 dark:bg-violet-500/5'
  }`;
}

function cnDot(read) {
  return `mt-1.5 h-2 w-2 shrink-0 rounded-full ${
    read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-gradient-to-r from-violet-600 to-blue-600'
  }`;
}
