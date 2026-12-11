import { Link } from 'react-router-dom';
import {
  Users,
  ArrowRight,
  CalendarDays,
  Megaphone,
  LogOut,
  Sparkles,
  Clock,
  BadgeCheck,
  Trophy,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { categoryMeta } from '../components/common/ClubCard';
import { Badge, EmptyState, StatCard } from '../components/common/UI';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { ConfirmDialog } from '../components/common/Modal';
import { useState } from 'react';
import { cx, gradientStyle } from '../utils/helpers';

export default function MyClubs() {
  const { myClubs, myMemberships, myPendingApplications, memberCount, getClub, removeMember, clubs } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();
  const [leaving, setLeaving] = useState(null);

  const totalEvents = myClubs.length;
  const activeMemberships = myMemberships.filter((m) => m.status === 'active');

  const handleLeave = () => {
    if (!leaving) return;
    removeMember(leaving);
    toast.info(`You left ${getClub(leaving)?.name || 'the club'}.`, 'Membership ended');
    setLeaving(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="container-x relative py-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            <BadgeCheck size={12} /> {currentUser.fullName}'s memberships
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            My Clubs
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500 sm:text-base dark:text-slate-400">
            Every squad you belong to, your role in each, and what's coming up next.
          </p>
        </div>
      </section>

      <div className="container-x py-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard icon={Users} label="Active clubs" value={myClubs.length} hint="Memberships in good standing" tone="violet" />
          <StatCard icon={Clock} label="Pending applications" value={myPendingApplications.length} hint="Waiting for club head" tone="amber" />
          <StatCard icon={Trophy} label="Roles held" value={activeMemberships.filter((m) => m.role !== 'member').length} hint="Coordinator / head roles" tone="green" />
        </div>

        {myClubs.length === 0 && myPendingApplications.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Your club journey starts here"
            message="You haven't joined any clubs yet. Explore what campus has to apply for your first one."
            action={
              <Link to="/clubs" className="btn-primary">
                Explore clubs <ArrowRight size={16} />
              </Link>
            }
            className="mt-8"
          />
        ) : (
          <>
            {/* Active clubs */}
            {myClubs.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-4 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  Joined clubs ({myClubs.length})
                </h2>
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {myClubs.map((club, i) => {
                    const meta = categoryMeta(club.category);
                    const myRow = myMemberships.find((m) => m.clubId === club.id && m.status === 'active');
                    return (
                      <article
                        key={club.id}
                        className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
                        style={{ animationDelay: `${i * 70}ms` }}
                      >
                        <div className="relative h-32 overflow-hidden">
                          <ImageWithFallback
                            src={club.cover || club.image}
                            alt={club.name}
                            className="h-full w-full"
                            imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                                {meta.emoji} {meta.label}
                              </p>
                              <h3 className="font-display text-base font-extrabold text-white">{club.name}</h3>
                            </div>
                            <Badge tone={myRow?.role === 'head' ? 'gradient' : 'green'}>
                              {myRow?.role === 'head' ? 'Club head' : myRow?.role || 'member'}
                            </Badge>
                          </div>
                        </div>

                        <div className="p-5">
                          <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{club.tagline}</p>

                          <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <Users size={13} className="text-violet-500" /> {memberCount(club)} members
                            </span>
                            <span className="flex items-center gap-1">
                              <CalendarDays size={13} className="text-blue-500" /> Est. {club.founded}
                            </span>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <Link to={`/clubs/${club.id}`} className="btn-secondary !py-2 !text-xs">
                              Club page <ArrowRight size={13} />
                            </Link>
                            <Link to="/events" className="btn-secondary !py-2 !text-xs">
                              <CalendarDays size={13} /> Events
                            </Link>
                            <Link to="/announcements" className="btn-secondary !py-2 !text-xs">
                              <Megaphone size={13} /> Updates
                            </Link>
                            <button
                              onClick={() => setLeaving(club.id)}
                              className="btn !border-rose-200 !bg-rose-50 !text-rose-600 hover:!bg-rose-100 dark:!border-rose-500/30 dark:!bg-rose-500/10 dark:!text-rose-400 !py-2 !text-xs"
                            >
                              <LogOut size={13} /> Leave
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Pending applications */}
            {myPendingApplications.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  <Clock size={18} className="text-amber-500" /> Pending applications ({myPendingApplications.length})
                </h2>
                <div className="space-y-3">
                  {myPendingApplications.map((row) => {
                    const club = getClub(row.clubId);
                    return (
                      <div
                        key={row.id}
                        className={cx(
                          'flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900',
                          'border-amber-200 dark:border-amber-500/25',
                        )}
                      >
                        <div className="flex items-center gap-3.5">
                          <ImageWithFallback
                            src={club?.image}
                            alt={club?.name}
                            className="h-12 w-12 rounded-xl"
                            imgClassName="h-full w-full rounded-xl object-cover"
                            gradient="from-amber-500 to-orange-500"
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{club?.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Applied {new Date(row.appliedAt).toLocaleDateString()} · awaiting club head approval
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge tone="amber">Pending</Badge>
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
          </>
        )}

        {/* Suggestions */}
        <section className="mt-12">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
            <Sparkles size={18} className="text-violet-500" /> Recommended for you
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {clubs
              .filter((c) => !myMemberships.some((m) => m.clubId === c.id))
              .slice(0, 4)
              .map((club) => {
                const meta = categoryMeta(club.category);
                return (
                  <Link
                    key={club.id}
                    to={`/clubs/${club.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-violet-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
                  >
                    <ImageWithFallback
                      src={club.image}
                      alt={club.name}
                      className="h-11 w-11 shrink-0 rounded-xl"
                      imgClassName="h-full w-full rounded-xl object-cover"
                      gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{club.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {meta.emoji} {meta.label}
                      </p>
                    </div>
                    <ArrowRight size={15} className="ml-auto shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600" />
                  </Link>
                );
              })}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(leaving)}
        onClose={() => setLeaving(null)}
        onConfirm={handleLeave}
        title="Leave this club?"
        message={`You will lose your role and access to ${getClub(leaving)?.name || 'this club'}'s member-only updates. You can always apply again later.`}
        confirmLabel="Leave club"
        danger
      />
    </div>
  );
}
