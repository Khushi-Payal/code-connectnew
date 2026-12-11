import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  CalendarPlus,
  Megaphone,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Crown,
  MapPin,
  Clock,
  Search,
  Send,
  UserMinus,
  ArrowRight,
  CalendarDays,
  Pin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Badge, StatCard, EmptyState } from '../components/common/UI';
import Modal, { ConfirmDialog } from '../components/common/Modal';
import FormField, { Input, Textarea, Select } from '../components/common/FormField';
import AnnouncementCard from '../components/common/AnnouncementCard';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { ButtonLoader } from '../components/common/Loader';
import { cx, formatDate, formatTime, timeAgo, initials, gradientStyle } from '../utils/helpers';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'applications', label: 'Applications', icon: UserCheck },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'events', label: 'Events', icon: CalendarPlus },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
];

const ROLES = ['member', 'volunteer', 'coordinator'];

const BANNER_PRESETS = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1503428593586-e225b39bddfe?auto=format&fit=crop&w=1200&q=80',
];

const ANN_TYPES = [
  { id: 'general', label: 'General' },
  { id: 'meeting', label: 'Meeting' },
  { id: 'update', label: 'Update' },
  { id: 'urgent', label: 'Urgent' },
];

const today = new Date().toISOString().slice(0, 10);

export default function ClubHeadDashboard() {
  const { currentUser, users } = useAuth();
  const toast = useToast();
  const {
    myManagedClubs,
    memberships,
    clubs,
    events,
    announcements,
    pendingForHead,
    reviewApplication,
    assignRole,
    removeMember,
    createEvent,
    deleteEvent,
    publishAnnouncement,
    deleteAnnouncement,
    togglePinAnnouncement,
    markAttendance,
    getAttendance,
    memberCount,
    getClub,
  } = useData();

  const [tab, setTab] = useState('overview');
  const [activeClubId, setActiveClubId] = useState(myManagedClubs[0]?.id || '');
  const [query, setQuery] = useState('');

  // Modals
  const [eventOpen, setEventOpen] = useState(false);
  const [annOpen, setAnnOpen] = useState(false);
  const [confirm, setConfirm] = useState(null); // {title, message, action, danger}
  const [attendanceEventId, setAttendanceEventId] = useState('');
  const [attendanceDraft, setAttendanceDraft] = useState(null);

  const activeClub =
    myManagedClubs.find((c) => c.id === activeClubId) || myManagedClubs[0] || null;

  const managedIds = useMemo(() => new Set(myManagedClubs.map((c) => c.id)), [myManagedClubs]);

  const clubMembers = useMemo(
    () => memberships.filter((m) => m.clubId === activeClub?.id && m.status === 'active'),
    [memberships, activeClub],
  );
  const clubEvents = useMemo(
    () =>
      events
        .filter((e) => e.clubId === activeClub?.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [events, activeClub],
  );
  const clubAnnouncements = useMemo(
    () =>
      announcements
        .filter((a) => a.clubId === activeClub?.id)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt)),
    [announcements, activeClub],
  );

  const userById = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubMembers;
    return clubMembers.filter((m) => {
      const u = userById[m.userId];
      return (
        u?.fullName.toLowerCase().includes(q) ||
        u?.studentId?.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
      );
    });
  }, [clubMembers, query, userById]);

  // ------------------------------ Actions ------------------------------
  const handleReview = (row, decision) => {
    const student = userById[row.userId];
    reviewApplication(row.id, decision);
    toast.success(
      decision === 'approved'
        ? `${student?.fullName || 'Student'} joined ${activeClub?.name || 'the club'}!`
        : `Application from ${student?.fullName || 'student'} rejected.`,
      decision === 'approved' ? 'Application approved' : 'Application rejected',
    );
  };

  const handleRole = (row, role) => {
    assignRole(row.id, role);
    const u = userById[row.userId];
    toast.success(`${u?.fullName || 'Member'} is now ${role}.`, 'Role updated');
  };

  const handleRemove = (row) => {
    const u = userById[row.userId];
    setConfirm({
      title: 'Remove member?',
      message: `${u?.fullName || 'This member'} will be removed from ${activeClub?.name || 'the club'}. They can apply again later.`,
      danger: true,
      confirmLabel: 'Remove member',
      action: () => {
        removeMember(row.id);
        toast.info(`${u?.fullName || 'Member'} removed from the club.`, 'Member removed');
      },
    });
  };

  if (myManagedClubs.length === 0) {
    return (
      <div className="container-x py-16">
        <EmptyState
          icon={Crown}
          title="No clubs assigned to you yet"
          message="Club heads are assigned by the platform admin. Reach out to Student Affairs to claim a club."
          action={
            <Link to="/dashboard" className="btn-primary">
              Back to dashboard <ArrowRight size={16} />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-violet-950 to-indigo-950">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="container-x relative flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-xl shadow-violet-600/30">
              <Crown size={26} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                Club head console
              </p>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                {currentUser.fullName}
              </h1>
              <p className="mt-0.5 text-sm text-slate-300">
                Managing {myManagedClubs.length} {myManagedClubs.length === 1 ? 'club' : 'clubs'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => setEventOpen(true)} className="btn !bg-white !text-violet-700 hover:!bg-violet-50 shadow-xl">
              <Plus size={16} /> New event
            </button>
            <button
              onClick={() => setAnnOpen(true)}
              className="btn border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20"
            >
              <Send size={15} /> Publish announcement
            </button>
          </div>
        </div>
      </section>

      <div className="container-x py-8">
        {/* Club switcher (for multi-club admins) */}
        {myManagedClubs.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-2.5">
            {myManagedClubs.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveClubId(c.id)}
                className={cx(
                  'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition',
                  activeClub?.id === c.id
                    ? 'border-transparent bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                )}
              >
                <ImageWithFallback
                  src={c.image}
                  alt=""
                  className="h-6 w-6 rounded-md"
                  imgClassName="h-full w-full rounded-md object-cover"
                  gradient="from-violet-600 to-blue-600"
                />
                {c.name}
              </button>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-7 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm no-scrollbar dark:border-slate-800 dark:bg-slate-900">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cx(
                'flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition',
                tab === id
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              )}
            >
              <Icon size={15} /> {label}
              {id === 'applications' && pendingForHead.length > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white">
                  {pendingForHead.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ------------------------- OVERVIEW ------------------------- */}
        {tab === 'overview' && activeClub && (
          <div className="animate-fade-in">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Users} label="Active members" value={memberCount(activeClub)} hint={activeClub.name} tone="violet" />
              <StatCard icon={UserCheck} label="Pending applications" value={pendingForHead.length} hint="Needs your review" tone="amber" />
              <StatCard icon={CalendarDays} label="Events created" value={clubEvents.length} hint="Past + upcoming" tone="blue" />
              <StatCard icon={Megaphone} label="Announcements" value={clubAnnouncements.length} hint="Published by you" tone="green" />
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-3">
              <div className="card overflow-hidden lg:col-span-2 animate-fade-in-up">
                <div className="relative h-40">
                  <ImageWithFallback
                    src={activeClub.cover || activeClub.image}
                    alt={activeClub.name}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover"
                    gradientStyle={gradientStyle(activeClub.colorFrom, activeClub.colorTo)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <h2 className="font-display text-xl font-extrabold text-white">{activeClub.name}</h2>
                    <p className="text-sm text-slate-300">{activeClub.tagline}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 text-center">
                  <MiniStat label="Founded" value={activeClub.founded} />
                  <MiniStat label="Location" value={activeClub.location} />
                  <MiniStat label="Awards" value={activeClub.stats?.awards ?? 0} />
                  <MiniStat label="Events hosted" value={activeClub.stats?.eventsHosted ?? 0} />
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 p-5 dark:border-slate-800">
                  <button onClick={() => setEventOpen(true)} className="btn-primary !py-2 !text-xs">
                    <Plus size={14} /> Create event
                  </button>
                  <button onClick={() => setAnnOpen(true)} className="btn-secondary !py-2 !text-xs">
                    <Megaphone size={14} /> Publish announcement
                  </button>
                  <Link to={`/clubs/${activeClub.id}`} className="btn-secondary !py-2 !text-xs">
                    View public page <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="card p-5 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
                <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recent activity
                </h3>
                <div className="mt-4 space-y-3.5">
                  {[
                    ...pendingForHead.slice(0, 3).map((p) => ({
                      key: p.id,
                      text: `${userById[p.userId]?.fullName || 'Someone'} applied`,
                      time: timeAgo(p.appliedAt),
                      tone: 'amber',
                    })),
                    ...clubEvents.slice(0, 2).map((e) => ({
                      key: e.id,
                      text: `${e.title} · ${formatDate(e.date)}`,
                      time: `${e.registeredUserIds?.length || 0} registered`,
                      tone: 'blue',
                    })),
                    ...clubAnnouncements.slice(0, 2).map((a) => ({
                      key: a.id,
                      text: a.title,
                      time: timeAgo(a.createdAt),
                      tone: 'green',
                    })),
                  ]
                    .slice(0, 6)
                    .map((item) => (
                      <div key={item.key} className="flex items-start gap-3">
                        <span
                          className={cx(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            item.tone === 'amber' && 'bg-amber-500',
                            item.tone === 'blue' && 'bg-blue-500',
                            item.tone === 'green' && 'bg-emerald-500',
                          )}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">{item.text}</p>
                          <p className="text-xs text-slate-400">{item.time}</p>
                        </div>
                      </div>
                    ))}
                  {pendingForHead.length === 0 && clubEvents.length === 0 && clubAnnouncements.length === 0 && (
                    <p className="text-sm text-slate-400">Nothing yet — create an event to get things rolling.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------ APPLICATIONS ------------------------ */}
        {tab === 'applications' && (
          <div className="animate-fade-in">
            {pendingForHead.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Inbox zero — no pending applications"
                message="When students apply to your clubs, they'll show up here for approval."
              />
            ) : (
              <div className="space-y-4">
                {pendingForHead.map((row) => {
                  const student = userById[row.userId];
                  const club = getClub(row.clubId);
                  return (
                    <div
                      key={row.id}
                      className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center animate-fade-in-up"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3.5">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-sm font-extrabold text-white">
                          {student?.avatar ? (
                            <img src={student.avatar} alt="" className="h-full w-full object-cover" />
                          ) : (
                            initials(student?.fullName || '?')
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-slate-900 dark:text-white">{student?.fullName}</p>
                            <Badge tone="violet">{club?.name}</Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {student?.studentId} · {student?.department} · {student?.year} · applied{' '}
                            {timeAgo(row.appliedAt)}
                          </p>
                          {row.message && (
                            <p className="mt-2 rounded-xl bg-slate-50 p-3 text-sm italic text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                              “{row.message}”
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2.5">
                        <button onClick={() => handleReview(row, 'approved')} className="btn-primary !py-2 !text-xs">
                          <CheckCircle2 size={15} /> Approve
                        </button>
                        <button onClick={() => handleReview(row, 'rejected')} className="btn-danger !py-2 !text-xs">
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* --------------------------- MEMBERS --------------------------- */}
        {tab === 'members' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {clubMembers.length} active members in {activeClub?.name}
              </p>
              <div className="relative max-w-xs">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search members…"
                  aria-label="Search members"
                  className="input !py-2 pl-10 !text-sm"
                />
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <EmptyState icon={Users} title="No members found" message="Try a different search or approve some applications first." />
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-3.5 font-bold">Member</th>
                      <th className="px-5 py-3.5 font-bold">Student ID</th>
                      <th className="px-5 py-3.5 font-bold">Joined</th>
                      <th className="px-5 py-3.5 font-bold">Role</th>
                      <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((row) => {
                      const u = userById[row.userId];
                      return (
                        <tr key={row.id} className="border-b border-slate-50 transition hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                                {u?.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : initials(u?.fullName || '?')}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-slate-800 dark:text-slate-100">{u?.fullName}</p>
                                <p className="truncate text-xs text-slate-500">{u?.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-slate-600 dark:text-slate-300">{u?.studentId}</td>
                          <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                            {row.joinedAt ? formatDate(row.joinedAt) : '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            {row.role === 'head' ? (
                              <Badge tone="gradient"><Crown size={10} /> Head</Badge>
                            ) : (
                              <select
                                value={row.role}
                                onChange={(e) => handleRole(row, e.target.value)}
                                aria-label={`Role for ${u?.fullName}`}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                {ROLES.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() => handleRemove(row)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                              aria-label={`Remove ${u?.fullName}`}
                            >
                              <UserMinus size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* --------------------------- EVENTS --------------------------- */}
        {tab === 'events' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {clubEvents.length} events · {clubEvents.reduce((s, e) => s + (e.registeredUserIds?.length || 0), 0)} total registrations
              </p>
              <button onClick={() => setEventOpen(true)} className="btn-primary !py-2 !text-xs">
                <Plus size={15} /> New event
              </button>
            </div>

            {clubEvents.length === 0 ? (
              <EmptyState
                icon={CalendarPlus}
                title="No events yet"
                message="Create your first event — it will appear on the public Events page instantly."
                action={
                  <button onClick={() => setEventOpen(true)} className="btn-primary">
                    Create event
                  </button>
                }
              />
            ) : (
              <div className="space-y-3">
                {clubEvents.map((e) => {
                  const past = e.date < today;
                  return (
                    <div key={e.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <ImageWithFallback
                        src={e.banner}
                        alt={e.title}
                        className="h-20 w-full shrink-0 rounded-xl sm:h-16 sm:w-24"
                        imgClassName="h-full w-full rounded-xl object-cover"
                        gradient="from-violet-600 to-blue-600"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-slate-900 dark:text-white">{e.title}</p>
                          <Badge tone={past ? 'slate' : 'green'}>{past ? 'Completed' : 'Upcoming'}</Badge>
                        </div>
                        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(e.date)} · {formatTime(e.time)}</span>
                          <span className="flex items-center gap-1"><MapPin size={12} /> {e.venue}</span>
                          <span className="flex items-center gap-1"><Users size={12} /> {e.registeredUserIds?.length || 0}/{e.capacity}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => {
                            setAttendanceEventId(e.id);
                            setTab('attendance');
                          }}
                          className="btn-secondary !py-2 !text-xs"
                        >
                          <ClipboardCheck size={14} /> Attendance
                        </button>
                        <button
                          onClick={() =>
                            setConfirm({
                              title: 'Delete event?',
                              message: `"${e.title}" and its registrations will be permanently removed.`,
                              danger: true,
                              confirmLabel: 'Delete event',
                              action: () => {
                                deleteEvent(e.id);
                                toast.info('Event deleted.', 'Removed');
                              },
                            })
                          }
                          className="rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                          aria-label="Delete event"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------ ANNOUNCEMENTS ------------------------ */}
        {tab === 'announcements' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {clubAnnouncements.length} announcements published
              </p>
              <button onClick={() => setAnnOpen(true)} className="btn-primary !py-2 !text-xs">
                <Send size={14} /> Publish
              </button>
            </div>

            {clubAnnouncements.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title="Nothing published yet"
                message="Share meeting notes, schedule changes or wins with your members."
                action={
                  <button onClick={() => setAnnOpen(true)} className="btn-primary">
                    Write announcement
                  </button>
                }
              />
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {clubAnnouncements.map((a, i) => (
                  <AnnouncementCard
                    key={a.id}
                    announcement={a}
                    clubName={activeClub?.name}
                    index={i}
                    canDelete
                    onDelete={(id) =>
                      setConfirm({
                        title: 'Delete announcement?',
                        message: `"${a.title}" will be removed for all members.`,
                        danger: true,
                        confirmLabel: 'Delete',
                        action: () => {
                          deleteAnnouncement(id);
                          toast.info('Announcement deleted.', 'Removed');
                        },
                      })
                    }
                    onTogglePin={togglePinAnnouncement}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ------------------------- ATTENDANCE ------------------------- */}
        {tab === 'attendance' && (
          <div className="animate-fade-in">
            <div className="card p-5">
              <label className="label" htmlFor="att-event">
                Choose an event
              </label>
              <select
                id="att-event"
                className="input max-w-lg"
                value={attendanceEventId}
                onChange={(e) => {
                  setAttendanceEventId(e.target.value);
                  const rec = getAttendance(e.target.value);
                  setAttendanceDraft(
                    Object.fromEntries((rec?.records || []).map((r) => [r.userId, r.status])),
                  );
                }}
              >
                <option value="">Select event…</option>
                {clubEvents.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} — {formatDate(e.date)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-400">
                Mark who showed up. Attendance is saved against the event and visible in member records.
              </p>
            </div>

            {attendanceEventId && (() => {
              const event = events.find((e) => e.id === attendanceEventId);
              if (!event) return null;
              const draft = attendanceDraft || {};
              const roster = clubMembers.filter(
                (m) => event.registeredUserIds?.includes(m.userId) || m.role !== 'member',
              );
              const list = roster.length ? roster : clubMembers;
              const presentCount = Object.values(draft).filter((s) => s === 'present').length;

              return (
                <div className="card mt-5 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <div>
                      <h3 className="font-display font-bold text-slate-900 dark:text-white">{event.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(event.date)} · {event.venue} · {presentCount}/{list.length} present
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setAttendanceDraft(Object.fromEntries(list.map((m) => [m.userId, 'present'])))
                        }
                        className="btn-secondary !py-2 !text-xs"
                      >
                        Mark all present
                      </button>
                      <button
                        onClick={() =>
                          setAttendanceDraft(Object.fromEntries(list.map((m) => [m.userId, 'absent'])))
                        }
                        className="btn-secondary !py-2 !text-xs"
                      >
                        Mark all absent
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-50 dark:divide-slate-800/60">
                    {list.map((m) => {
                      const u = userById[m.userId];
                      const status = draft[m.userId] || 'absent';
                      return (
                        <div key={m.id} className="flex items-center justify-between gap-4 px-5 py-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                              {u?.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : initials(u?.fullName || '?')}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{u?.fullName}</p>
                              <p className="truncate text-xs text-slate-500">{u?.studentId} · {m.role}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            <button
                              onClick={() => setAttendanceDraft((d) => ({ ...d, [m.userId]: 'present' }))}
                              className={cx(
                                'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                                status === 'present'
                                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                                  : 'bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400',
                              )}
                            >
                              <CheckCircle2 size={13} /> Present
                            </button>
                            <button
                              onClick={() => setAttendanceDraft((d) => ({ ...d, [m.userId]: 'absent' }))}
                              className={cx(
                                'flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                                status === 'absent'
                                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                                  : 'bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-400',
                              )}
                            >
                              <XCircle size={13} /> Absent
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {list.length === 0 && (
                      <p className="px-5 py-8 text-center text-sm text-slate-400">
                        No members on the roster yet.
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                    <button
                      onClick={() => {
                        const records = list.map((m) => ({
                          userId: m.userId,
                          status: draft[m.userId] || 'absent',
                        }));
                        markAttendance(event.id, records);
                        toast.success(
                          `${records.filter((r) => r.status === 'present').length}/${records.length} marked present.`,
                          'Attendance saved',
                        );
                      }}
                      className="btn-primary"
                    >
                      <ClipboardCheck size={16} /> Save attendance
                    </button>
                  </div>
                </div>
              );
            })()}

            {attendanceEventId && !events.find((e) => e.id === attendanceEventId) && (
              <EmptyState icon={ClipboardCheck} title="Event not found" message="Pick another event from the list." className="mt-5" />
            )}
          </div>
        )}
      </div>

      {/* ======================= CREATE EVENT MODAL ======================= */}
      <CreateEventModal
        open={eventOpen}
        onClose={() => setEventOpen(false)}
        clubs={myManagedClubs}
        defaultClubId={activeClub?.id}
        onCreate={(data) => {
          createEvent(data);
          setEventOpen(false);
          setTab('events');
          toast.success(`"${data.title}" is live on the Events page.`, 'Event created');
        }}
      />

      {/* ==================== PUBLISH ANNOUNCEMENT MODAL ==================== */}
      <PublishAnnouncementModal
        open={annOpen}
        onClose={() => setAnnOpen(false)}
        clubs={myManagedClubs}
        defaultClubId={activeClub?.id}
        onPublish={(data) => {
          publishAnnouncement(data);
          setAnnOpen(false);
          setTab('announcements');
          toast.success('Your announcement was pushed to members.', 'Published');
        }}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm?.action?.()}
        title={confirm?.title || 'Are you sure?'}
        message={confirm?.message || ''}
        confirmLabel={confirm?.confirmLabel || 'Confirm'}
        danger={confirm?.danger}
      />
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <p className="font-display text-base font-extrabold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

/* ------------------------------ Modals ------------------------------ */

function CreateEventModal({ open, onClose, clubs, defaultClubId, onCreate }) {
  const [form, setForm] = useState({
    clubId: defaultClubId || '',
    title: '',
    description: '',
    date: '',
    time: '17:00',
    venue: '',
    capacity: '60',
    fee: '0',
    banner: BANNER_PRESETS[0],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  // Keep the club in sync when the switcher changes.
  const effectiveClubId = form.clubId || defaultClubId || '';

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!effectiveClubId) errs.clubId = 'Select a club';
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.date) errs.date = 'Pick a date';
    else if (form.date < today) errs.date = 'Date cannot be in the past';
    if (!form.time) errs.time = 'Pick a time';
    if (!form.venue.trim()) errs.venue = 'Venue is required';
    if (Number(form.capacity) < 1) errs.capacity = 'Capacity must be at least 1';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    await new Promise((r) => setTimeout(r, 450));
    onCreate({ ...form, clubId: effectiveClubId });
    setSaving(false);
    setForm((f) => ({ ...f, title: '', description: '', date: '', venue: '' }));
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new event" subtitle="It appears on the public Events page instantly." size="lg">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Club" htmlFor="ev-club" error={errors.clubId} required className="sm:col-span-2">
            <Select id="ev-club" value={effectiveClubId} onChange={set('clubId')} error={errors.clubId}>
              <option value="">Select club</option>
              {clubs.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Event title" htmlFor="ev-title" error={errors.title} required className="sm:col-span-2">
            <Input id="ev-title" placeholder="e.g. HackCamp 4.0 — 24h Hackathon" value={form.title} onChange={set('title')} error={errors.title} />
          </FormField>

          <FormField label="Date" htmlFor="ev-date" error={errors.date} required>
            <Input id="ev-date" type="date" min={today} value={form.date} onChange={set('date')} error={errors.date} />
          </FormField>

          <FormField label="Time" htmlFor="ev-time" error={errors.time} required>
            <Input id="ev-time" type="time" value={form.time} onChange={set('time')} error={errors.time} />
          </FormField>

          <FormField label="Venue" htmlFor="ev-venue" error={errors.venue} required>
            <Input id="ev-venue" placeholder="e.g. Innovation Auditorium" value={form.venue} onChange={set('venue')} error={errors.venue} />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Capacity" htmlFor="ev-cap" error={errors.capacity}>
              <Input id="ev-cap" type="number" min="1" value={form.capacity} onChange={set('capacity')} error={errors.capacity} />
            </FormField>
            <FormField label="Fee (₹)" htmlFor="ev-fee" error={errors.fee}>
              <Input id="ev-fee" type="number" min="0" value={form.fee} onChange={set('fee')} error={errors.fee} />
            </FormField>
          </div>

          <FormField label="Description" htmlFor="ev-desc" error={errors.description} required className="sm:col-span-2">
            <Textarea id="ev-desc" placeholder="What's happening, who should come, what to bring…" value={form.description} onChange={set('description')} error={errors.description} />
          </FormField>

          <FormField label="Banner" htmlFor="ev-banner" className="sm:col-span-2" hint="Pick a preset or paste your own image URL">
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {BANNER_PRESETS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, banner: url }))}
                  aria-label="Choose banner"
                  className={cx(
                    'h-14 overflow-hidden rounded-xl border-2 transition',
                    form.banner === url ? 'border-violet-600 ring-2 ring-violet-600/30' : 'border-transparent hover:border-violet-300',
                  )}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <Input
              className="mt-2.5"
              placeholder="https://… custom banner URL (optional)"
              value={form.banner.startsWith('https://images.unsplash.com/photo-15') && !BANNER_PRESETS.includes(form.banner) ? form.banner : ''}
              onChange={(e) => setForm((f) => ({ ...f, banner: e.target.value }))}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <ButtonLoader label="Publishing…" /> : <><Plus size={16} /> Create event</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function PublishAnnouncementModal({ open, onClose, clubs, defaultClubId, onPublish }) {
  const [form, setForm] = useState({
    clubId: defaultClubId || '',
    title: '',
    body: '',
    type: 'general',
    pinned: false,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const effectiveClubId = form.clubId || defaultClubId || '';

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.body.trim()) errs.body = 'Message is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    onPublish({ ...form, clubId: effectiveClubId });
    setSaving(false);
    setForm((f) => ({ ...f, title: '', body: '', pinned: false }));
  };

  return (
    <Modal open={open} onClose={onClose} title="Publish announcement" subtitle="Members get an instant notification.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField label="Club" htmlFor="an-club" required>
          <Select id="an-club" value={effectiveClubId} onChange={set('clubId')}>
            <option value="">Select club</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>

        <FormField label="Title" htmlFor="an-title" error={errors.title} required>
          <Input id="an-title" placeholder="e.g. Weekly DSA clinic moved to Room 204" value={form.title} onChange={set('title')} error={errors.title} />
        </FormField>

        <FormField label="Type" htmlFor="an-type">
          <Select id="an-type" value={form.type} onChange={set('type')}>
            {ANN_TYPES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </Select>
        </FormField>

        <FormField label="Message" htmlFor="an-body" error={errors.body} required>
          <Textarea id="an-body" placeholder="Write the announcement…" value={form.body} onChange={set('body')} error={errors.body} />
        </FormField>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={form.pinned}
            onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))}
            className="h-4 w-4 rounded accent-violet-600"
          />
          <Pin size={14} /> Pin to the top of the feed
        </label>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <ButtonLoader label="Publishing…" /> : <><Send size={16} /> Publish</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
