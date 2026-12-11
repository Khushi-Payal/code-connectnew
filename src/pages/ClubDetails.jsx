import { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Users,
  MapPin,
  Mail,
  CalendarDays,
  CheckCircle2,
  ArrowLeft,
  Send,
  UserCheck,
  Clock,
  Trophy,
  Activity,
  IdCard,
  Sparkles,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { categoryMeta, ClubRow } from '../components/common/ClubCard';
import EventCard from '../components/common/EventCard';
import { Badge, SectionHeading, EmptyState } from '../components/common/UI';
import Modal from '../components/common/Modal';
import FormField, { Textarea } from '../components/common/FormField';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { PageLoader, ButtonLoader } from '../components/common/Loader';
import { cx, formatDate, initials, gradientStyle } from '../utils/helpers';

const TABS = [
  { id: 'about', label: 'About', icon: Sparkles },
  { id: 'positions', label: 'Open positions', icon: IdCard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'events', label: 'Events', icon: CalendarDays },
];

export default function ClubDetails() {
  const { clubId } = useParams();
  const navigate = useNavigate();
  const { currentUser, users } = useAuth();
  const toast = useToast();
  const {
    getClub,
    clubs,
    memberships,
    clubMemberRows,
    clubPendingRows,
    memberCount,
    events,
    applyToClub,
    withdrawApplication,
  } = useData();

  const [tab, setTab] = useState('about');
  const [applyOpen, setApplyOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const club = getClub(clubId);
  const userById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const myMembership = useMemo(
    () => memberships.find((m) => m.clubId === club?.id && m.userId === currentUser?.id),
    [memberships, club, currentUser],
  );

  if (!club) {
    return (
      <div className="container-x py-20">
        <EmptyState
          title="Club not found"
          message="This club may have been removed or the link is incorrect."
          action={
            <Link to="/clubs" className="btn-primary">
              <ArrowLeft size={16} /> Back to clubs
            </Link>
          }
        />
      </div>
    );
  }

  const meta = categoryMeta(club.category);
  const members = clubMemberRows(club.id);
  const pending = clubPendingRows(club.id);
  const clubEvents = events
    .filter((e) => e.clubId === club.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const related = clubs.filter((c) => c.category === club.category && c.id !== club.id).slice(0, 3);
  const isMember = myMembership?.status === 'active';
  const isPending = myMembership?.status === 'pending';

  const handleApply = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.warning('Create an account or log in to apply.', 'Login required');
      navigate('/login', { state: { from: `/clubs/${club.id}` } });
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    const res = applyToClub(club.id, message.trim());
    setSubmitting(false);
    if (!res.ok) {
      toast.warning(res.error, 'Already covered');
      setApplyOpen(false);
      return;
    }
    toast.success(`Your application to ${club.name} was submitted!`, 'Application sent');
    setApplyOpen(false);
    setMessage('');
  };

  const handleWithdraw = () => {
    if (!myMembership) return;
    withdrawApplication(myMembership.id);
    toast.info('Your application has been withdrawn.', 'Withdrawn');
  };

  return (
    <div className="min-h-screen">
      {/* Cover */}
      <div className="relative h-56 w-full overflow-hidden sm:h-72">
        <ImageWithFallback
          src={club.cover || club.image}
          alt={`${club.name} cover`}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover"
          gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/10" />
        <div className="container-x absolute inset-x-0 top-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-white/25"
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>
      </div>

      <div className="container-x -mt-16 relative pb-16">
        {/* Header card */}
        <div className="card p-6 sm:p-7 animate-fade-in-up">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <ImageWithFallback
              src={club.image}
              alt={club.name}
              className="h-24 w-24 shrink-0 rounded-3xl border-4 border-white shadow-xl dark:border-slate-900"
              imgClassName="h-full w-full rounded-3xl object-cover"
              gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={meta.tone}>
                  {meta.emoji} {meta.label}
                </Badge>
                {club.featured && (
                  <Badge tone="gradient">
                    <Sparkles size={10} /> Featured
                  </Badge>
                )}
                <Badge tone="green">Est. {club.founded}</Badge>
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {club.name}
              </h1>
              <p className="mt-1 text-sm font-semibold text-violet-600 dark:text-violet-400">{club.tagline}</p>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-violet-500" /> {memberCount(club)} members
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-blue-500" /> {club.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail size={14} className="text-rose-500" /> {club.email}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 flex-col gap-2.5 sm:items-end">
              {!currentUser ? (
                <button onClick={() => navigate('/login', { state: { from: `/clubs/${club.id}` } })} className="btn-primary">
                  <Send size={16} /> Apply Now
                </button>
              ) : isMember ? (
                <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                  <CheckCircle2 size={16} /> You're a member
                </span>
              ) : isPending ? (
                <div className="flex flex-col items-end gap-2">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30">
                    <Clock size={16} /> Application pending
                  </span>
                  <button onClick={handleWithdraw} className="text-xs font-bold text-slate-400 hover:text-rose-500">
                    Withdraw application
                  </button>
                </div>
              ) : (
                <button onClick={() => setApplyOpen(true)} className="btn-primary">
                  <Send size={16} /> Apply Now
                </button>
              )}
              <Link to="/events" className="btn-secondary">
                <CalendarDays size={16} /> View events
              </Link>
              <p className="text-[11px] font-semibold text-slate-400">
                {pending.length} pending · {members.length} active members
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex gap-1 overflow-x-auto border-t border-slate-100 pt-4 no-scrollbar dark:border-slate-800">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cx(
                  'flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition',
                  tab === id
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                )}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {tab === 'about' && (
              <div className="card p-6 sm:p-7 animate-fade-in">
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  About {club.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {club.longDescription || club.description}
                </p>

                <h3 className="mt-7 flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <Activity size={16} className="text-violet-500" /> What we do
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {(club.activities || []).map((a) => (
                    <li key={a} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                      {a}
                    </li>
                  ))}
                  {(club.activities || []).length === 0 && (
                    <li className="text-sm text-slate-400">Activities will be posted soon.</li>
                  )}
                </ul>

                {(club.tags || []).length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {club.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-7 grid gap-4 sm:grid-cols-3">
                  <MiniStat icon={Users} label="Members" value={memberCount(club)} />
                  <MiniStat icon={Trophy} label="Awards" value={club.stats?.awards ?? 0} />
                  <MiniStat icon={CalendarDays} label="Events hosted" value={club.stats?.eventsHosted ?? 0} />
                </div>
              </div>
            )}

            {tab === 'positions' && (
              <div className="card p-6 sm:p-7 animate-fade-in">
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  Open positions
                </h2>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  Roles are assigned by the club head after your application is approved.
                </p>
                <div className="mt-5 space-y-3">
                  {(club.positions || []).map((p) => {
                    const open = Math.max((p.slots || 0) - (p.filled || 0), 0);
                    return (
                      <div
                        key={p.title}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{p.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {p.filled}/{p.slots} filled
                          </p>
                        </div>
                        <Badge tone={open > 0 ? 'green' : 'rose'}>
                          {open > 0 ? `${open} open` : 'Full'}
                        </Badge>
                      </div>
                    );
                  })}
                  {(club.positions || []).length === 0 && (
                    <p className="text-sm text-slate-400">No listed positions right now — general members welcome!</p>
                  )}
                </div>
              </div>
            )}

            {tab === 'members' && (
              <div className="card p-6 sm:p-7 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    Members ({members.length})
                  </h2>
                  {!isMember && !isPending && (
                    <button onClick={() => setApplyOpen(true)} className="text-xs font-bold text-violet-600 hover:text-violet-700">
                      Join them →
                    </button>
                  )}
                </div>
                <div className="mt-5 space-y-2.5">
                  {members.slice(0, 12).map((row) => {
                    const user = userById[row.userId];
                    return (
                      <div key={row.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
                        <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                          {user?.avatar ? (
                            <img src={user.avatar} alt="" className="h-full w-full object-cover" />
                          ) : (
                            initials(user?.fullName || '?')
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                            {user?.fullName || 'Member'}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {user?.department || 'Campus'} {user?.year ? `· ${user.year}` : ''}
                          </p>
                        </div>
                        <Badge tone={row.role === 'head' ? 'gradient' : row.role === 'coordinator' ? 'violet' : 'slate'}>
                          {row.role}
                        </Badge>
                      </div>
                    );
                  })}
                  {members.length === 0 && (
                    <p className="text-sm text-slate-400">No members yet — be the first to join!</p>
                  )}
                </div>
                {members.length > 12 && (
                  <p className="mt-4 text-center text-xs font-semibold text-slate-400">
                    + {members.length - 12} more members
                  </p>
                )}
              </div>
            )}

            {tab === 'events' && (
              <div className="animate-fade-in">
                {clubEvents.length === 0 ? (
                  <div className="card p-6">
                    <EmptyState
                      icon={CalendarDays}
                      title="No events yet"
                      message={`${club.name} hasn't published any events. Follow along on the announcements page.`}
                    />
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {clubEvents.map((e, i) => (
                      <EventCard
                        key={e.id}
                        event={e}
                        club={club}
                        compact
                        index={i}
                        registered={Boolean(currentUser && e.registeredUserIds?.includes(currentUser.id))}
                        onToggleRegister={() => navigate('/events')}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Club head */}
            <div className="card overflow-hidden animate-fade-in-up">
              <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-5 py-4">
                <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-violet-100">
                  <UserCheck size={13} /> Club head
                </p>
              </div>
              <div className="-mt-7 px-5 pb-5">
                <ImageWithFallback
                  src={club.head?.avatar}
                  alt={club.head?.name}
                  className="h-16 w-16 rounded-2xl border-4 border-white shadow-lg dark:border-slate-900"
                  imgClassName="h-full w-full rounded-2xl object-cover"
                  gradient="from-violet-600 to-blue-600"
                />
                <p className="mt-3 font-display text-base font-extrabold text-slate-900 dark:text-white">
                  {club.head?.name || 'To be announced'}
                </p>
                <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                  {club.head?.role || 'Club President'}
                </p>
                <a
                  href={`mailto:${club.head?.email || club.email}`}
                  className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-violet-600 dark:text-slate-400"
                >
                  <Mail size={13} /> {club.head?.email || club.email}
                </a>
                <button onClick={() => setApplyOpen(true)} disabled={isMember || isPending} className="btn-primary mt-4 w-full disabled:opacity-50">
                  {isMember ? 'Already a member' : isPending ? 'Application pending' : 'Apply to join'}
                </button>
              </div>
            </div>

            {/* Upcoming club events */}
            <div className="card p-5 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
              <h3 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <CalendarDays size={14} className="text-violet-500" /> Next events
              </h3>
              <div className="mt-4 space-y-3">
                {clubEvents.slice(0, 3).map((e) => (
                  <Link
                    key={e.id}
                    to="/events"
                    className="block rounded-2xl border border-slate-100 p-3.5 transition hover:border-violet-300 hover:shadow-sm dark:border-slate-800 dark:hover:border-violet-600"
                  >
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{e.title}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {formatDate(e.date)} · {e.venue}
                    </p>
                  </Link>
                ))}
                {clubEvents.length === 0 && (
                  <p className="text-xs text-slate-400">Nothing on the calendar yet.</p>
                )}
              </div>
            </div>

            {/* Related clubs */}
            {related.length > 0 && (
              <div className="animate-fade-in-up" style={{ animationDelay: '220ms' }}>
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Sparkles size={14} className="text-blue-500" /> Similar clubs
                </h3>
                <div className="space-y-3">
                  {related.map((c) => (
                    <ClubRow key={c.id} club={c} memberCount={memberCount(c)} />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Apply modal */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply to ${club.name}`}
        subtitle="Tell the club head why you'd be a great addition."
      >
        <form onSubmit={handleApply} className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <ImageWithFallback
              src={currentUser?.avatar}
              alt={currentUser?.fullName}
              className="h-11 w-11 rounded-xl"
              imgClassName="h-full w-full rounded-xl object-cover"
              gradient="from-violet-600 to-blue-600"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                {currentUser?.fullName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {currentUser?.studentId} · {currentUser?.department} · {currentUser?.year}
              </p>
            </div>
          </div>

          <FormField label="Why do you want to join?" htmlFor="apply-msg" hint="Optional but recommended — 2–3 lines is perfect.">
            <Textarea
              id="apply-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I'd love to join because…"
              maxLength={400}
            />
          </FormField>

          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setApplyOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? <ButtonLoader label="Submitting…" /> : <><Send size={16} /> Submit application</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-800/40">
      <Icon size={18} className="mx-auto text-violet-500" />
      <p className="mt-1.5 font-display text-xl font-extrabold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}
