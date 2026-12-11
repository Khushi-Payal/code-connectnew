import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Building2,
  Crown,
  CalendarDays,
  UserCheck,
  Search,
  Ban,
  CheckCircle2,
  Trash2,
  Plus,
  Star,
  ArrowRight,
  Sparkles,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Badge, StatCard, EmptyState } from '../components/common/UI';
import Modal, { ConfirmDialog } from '../components/common/Modal';
import FormField, { Input, Textarea, Select } from '../components/common/FormField';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { ButtonLoader } from '../components/common/Loader';
import { cx, formatDate, timeAgo, initials, gradientStyle } from '../utils/helpers';

const TABS = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'clubs', label: 'Clubs', icon: Building2 },
  { id: 'heads', label: 'Club heads', icon: Crown },
  { id: 'events', label: 'Events', icon: CalendarDays },
];

const CLUB_CATEGORIES = [
  { id: 'coding', label: 'Coding' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'sports', label: 'Sports' },
  { id: 'music', label: 'Music' },
  { id: 'dance', label: 'Dance' },
  { id: 'photography', label: 'Photography' },
  { id: 'drama', label: 'Drama' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'literary', label: 'Literary' },
  { id: 'other', label: 'Other' },
];

const CLUB_IMAGE_PRESETS = [
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
];

export default function AdminDashboard() {
  const { users, updateUser, deleteUser } = useAuth();
  const toast = useToast();
  const {
    clubs,
    events,
    memberships,
    announcements,
    createClub,
    updateClub,
    deleteClub,
    deleteEvent,
    memberCount,
    pendingForHead,
    addMember,
  } = useData();

  const [tab, setTab] = useState('overview');
  const [query, setQuery] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [clubModal, setClubModal] = useState(false);
  const [headModal, setHeadModal] = useState(null); // {user}

  const students = users.filter((u) => u.role === 'student');
  const heads = users.filter((u) => u.role === 'head');

  const pendingApplications = memberships.filter((m) => m.status === 'pending');
  const activeMemberships = memberships.filter((m) => m.status === 'active');

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.studentId?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q),
    );
  }, [students, query]);

  const categoryStats = useMemo(() => {
    const counts = {};
    clubs.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    const max = Math.max(1, ...Object.values(counts));
    return { counts, max };
  }, [clubs]);

  const recentUsers = [...users].sort((a, b) => (b.joinedAt || '').localeCompare(a.joinedAt || '')).slice(0, 5);

  // ------------------------------ Actions ------------------------------
  const toggleBlock = (user) => {
    const next = user.status === 'blocked' ? 'active' : 'blocked';
    updateUser(user.id, { status: next });
    toast.success(
      `${user.fullName} is now ${next === 'blocked' ? 'blocked from logging in' : 'active again'}.`,
      next === 'blocked' ? 'Student blocked' : 'Student unblocked',
    );
  };

  const changeRole = (user, role) => {
    updateUser(user.id, { role });
    toast.success(`${user.fullName} is now ${role}.`, 'Role updated');
  };

  const removeUser = (user) => {
    setConfirm({
      title: 'Delete this account?',
      message: `${user.fullName} (${user.email}) and their data will be removed permanently.`,
      danger: true,
      confirmLabel: 'Delete account',
      action: () => {
        deleteUser(user.id);
        toast.info('Account deleted.', 'Removed');
      },
    });
  };

  const promoteToHead = (user, clubId) => {
    const club = clubs.find((c) => c.id === clubId);
    if (!club) return;
    updateUser(user.id, { role: 'head' });
    updateClub(clubId, {
      headId: user.id,
      head: {
        name: user.fullName,
        role: 'President',
        email: user.email,
        avatar: user.avatar || '',
      },
    });
    addMember(clubId, user.id, 'head');
    setHeadModal(null);
    toast.success(`${user.fullName} now heads ${club.name}.`, 'Club head assigned');
  };

  const demoteHead = (user) => {
    updateUser(user.id, { role: 'student' });
    clubs
      .filter((c) => c.headId === user.id)
      .forEach((c) => updateClub(c.id, { headId: null }));
    toast.info(`${user.fullName} is a student again.`, 'Role changed');
  };

  const toggleFeatured = (club) => {
    updateClub(club.id, { featured: !club.featured });
    toast.success(
      `${club.name} ${club.featured ? 'removed from' : 'added to'} featured clubs.`,
      'Updated',
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-indigo-950 to-violet-950">
        <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="container-x relative flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-rose-500 via-violet-600 to-blue-600 text-white shadow-xl shadow-violet-600/30">
              <ShieldCheck size={26} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Platform administration
              </p>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Admin Dashboard
              </h1>
              <p className="mt-0.5 text-sm text-slate-300">
                Manage students, clubs, heads and events across campus
              </p>
            </div>
          </div>
          <button onClick={() => setClubModal(true)} className="btn !bg-white !text-violet-700 hover:!bg-violet-50 shadow-xl">
            <Plus size={16} /> Create club
          </button>
        </div>
      </section>

      <div className="container-x py-8">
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
              {id === 'students' && (
                <span className="rounded-full bg-slate-100 px-2 text-[10px] font-extrabold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {students.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ========================= OVERVIEW ========================= */}
        {tab === 'overview' && (
          <div className="animate-fade-in">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard icon={Users} label="Students" value={students.length} hint={`${users.length} total accounts`} tone="violet" />
              <StatCard icon={Building2} label="Clubs" value={clubs.length} hint={`${clubs.filter((c) => c.featured).length} featured`} tone="blue" />
              <StatCard icon={Crown} label="Club heads" value={heads.length} hint="Managing clubs" tone="amber" />
              <StatCard icon={CalendarDays} label="Events" value={events.length} hint={`${events.reduce((s, e) => s + (e.registeredUserIds?.length || 0), 0)} registrations`} tone="green" />
              <StatCard icon={UserCheck} label="Pending apps" value={pendingApplications.length} hint="Awaiting review" tone="rose" />
              <StatCard icon={Megaphone} label="Announcements" value={announcements.length} hint="Published" tone="violet" />
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-3">
              {/* Club category chart */}
              <div className="card p-6 lg:col-span-2 animate-fade-in-up">
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                  <TrendingUp size={17} className="text-violet-500" /> Clubs by category
                </h2>
                <div className="mt-5 space-y-3">
                  {CLUB_CATEGORIES.filter((c) => categoryStats.counts[c.id]).map((c) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-xs font-bold text-slate-500 dark:text-slate-400">{c.label}</span>
                      <div className="h-6 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="flex h-full items-center justify-end rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 pr-2 text-[10px] font-extrabold text-white transition-all duration-700"
                          style={{ width: `${(categoryStats.counts[c.id] / categoryStats.max) * 100}%` }}
                        >
                          {categoryStats.counts[c.id]}
                        </div>
                      </div>
                    </div>
                  ))}
                  {clubs.length === 0 && <p className="text-sm text-slate-400">No clubs yet.</p>}
                </div>

                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
                  <MiniStat label="Active memberships" value={activeMemberships.length} />
                  <MiniStat label="Acceptance rate" value={`${memberships.length ? Math.round((activeMemberships.length / memberships.length) * 100) : 0}%`} />
                  <MiniStat label="Avg. members / club" value={clubs.length ? Math.round(activeMemberships.length / clubs.length) : 0} />
                </div>
              </div>

              {/* Recent signups */}
              <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
                <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                  <Sparkles size={17} className="text-blue-500" /> Recent signups
                </h2>
                <div className="mt-4 space-y-3.5">
                  {recentUsers.map((u) => (
                    <div key={u.id} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                        {u.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : initials(u.fullName)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">{u.fullName}</p>
                        <p className="truncate text-xs text-slate-500">{u.department} · {u.year}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                        {u.joinedAt ? timeAgo(u.joinedAt) : ''}
                      </span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setTab('students')} className="btn-secondary mt-5 w-full !py-2 !text-xs">
                  Manage students <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================= STUDENTS ========================= */}
        {tab === 'students' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {filteredStudents.length} of {students.length} students
              </p>
              <div className="relative max-w-sm">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, email, ID, department…"
                  aria-label="Search students"
                  className="input !py-2 pl-10 !text-sm"
                />
              </div>
            </div>

            {filteredStudents.length === 0 ? (
              <EmptyState icon={Users} title="No students found" message="Try a different search term." />
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-3.5 font-bold">Student</th>
                      <th className="px-5 py-3.5 font-bold">ID / Department</th>
                      <th className="px-5 py-3.5 font-bold">Clubs</th>
                      <th className="px-5 py-3.5 font-bold">Status</th>
                      <th className="px-5 py-3.5 font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((u) => {
                      const clubCount = memberships.filter((m) => m.userId === u.id && m.status === 'active').length;
                      return (
                        <tr key={u.id} className="border-b border-slate-50 transition hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                                {u.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : initials(u.fullName)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-slate-800 dark:text-slate-100">{u.fullName}</p>
                                <p className="truncate text-xs text-slate-500">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-600 dark:text-slate-300">{u.studentId}</p>
                            <p className="text-xs text-slate-500">{u.department} · {u.year}</p>
                          </td>
                          <td className="px-5 py-3.5 font-bold text-slate-600 dark:text-slate-300">{clubCount}</td>
                          <td className="px-5 py-3.5">
                            <Badge tone={u.status === 'blocked' ? 'rose' : 'green'}>
                              {u.status === 'blocked' ? 'Blocked' : 'Active'}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => toggleBlock(u)}
                                className={cx('btn !px-3 !py-1.5 !text-[11px]', u.status === 'blocked' ? 'btn-secondary' : 'btn-secondary !text-rose-500')}
                                title={u.status === 'blocked' ? 'Unblock student' : 'Block student'}
                              >
                                {u.status === 'blocked' ? <><CheckCircle2 size={13} /> Unblock</> : <><Ban size={13} /> Block</>}
                              </button>
                              <button
                                onClick={() => setHeadModal({ user: u })}
                                className="btn btn-secondary !px-3 !py-1.5 !text-[11px]"
                                title="Promote to club head"
                              >
                                <Crown size={13} /> Make head
                              </button>
                              <button
                                onClick={() => removeUser(u)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                aria-label={`Delete ${u.fullName}`}
                                title="Delete account"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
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

        {/* ========================== CLUBS ========================== */}
        {tab === 'clubs' && (
          <div className="animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{clubs.length} clubs on the platform</p>
              <button onClick={() => setClubModal(true)} className="btn-primary !py-2 !text-xs">
                <Plus size={15} /> Create club
              </button>
            </div>

            {clubs.length === 0 ? (
              <EmptyState icon={Building2} title="No clubs yet" message="Create the first club to get campus life started." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {clubs.map((club, i) => (
                  <div key={club.id} className="card overflow-hidden animate-fade-in-up" style={{ animationDelay: `${i * 40}ms` }}>
                    <div className="flex gap-3 p-4">
                      <ImageWithFallback
                        src={club.image}
                        alt={club.name}
                        className="h-16 w-16 shrink-0 rounded-2xl"
                        imgClassName="h-full w-full rounded-2xl object-cover"
                        gradientStyle={gradientStyle(club.colorFrom, club.colorTo)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate font-bold text-slate-900 dark:text-white">{club.name}</p>
                          {club.featured && <Star size={13} className="shrink-0 text-amber-400" fill="currentColor" />}
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {club.category} · {memberCount(club)} members · est. {club.founded}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          Head: {club.head?.name || 'Unassigned'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                      <Link to={`/clubs/${club.id}`} className="btn btn-secondary !px-3 !py-1.5 !text-[11px]">
                        View <ArrowRight size={12} />
                      </Link>
                      <button onClick={() => toggleFeatured(club)} className="btn btn-secondary !px-3 !py-1.5 !text-[11px]">
                        <Star size={12} /> {club.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        onClick={() =>
                          setConfirm({
                            title: 'Delete club?',
                            message: `${club.name}, its memberships, events and announcements will be permanently removed.`,
                            danger: true,
                            confirmLabel: 'Delete club',
                            action: () => {
                              deleteClub(club.id);
                              toast.info(`${club.name} deleted.`, 'Club removed');
                            },
                          })
                        }
                        className="btn !px-3 !py-1.5 !text-[11px] !border-rose-200 !bg-rose-50 !text-rose-600 dark:!border-rose-500/30 dark:!bg-rose-500/10 dark:!text-rose-400"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================= CLUB HEADS ========================= */}
        {tab === 'heads' && (
          <div className="animate-fade-in">
            <p className="mb-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {heads.length} club heads · {clubs.filter((c) => !c.headId).length} clubs without a head
            </p>

            {heads.length === 0 ? (
              <EmptyState
                icon={Crown}
                title="No club heads assigned"
                message="Promote a student to club head from the Students tab."
                action={
                  <button onClick={() => setTab('students')} className="btn-primary">
                    Go to students
                  </button>
                }
              />
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-3.5 font-bold">Head</th>
                      <th className="px-5 py-3.5 font-bold">Club</th>
                      <th className="px-5 py-3.5 font-bold">Department</th>
                      <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {heads.map((u) => {
                      const club = clubs.find((c) => c.headId === u.id);
                      return (
                        <tr key={u.id} className="border-b border-slate-50 transition hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-xs font-extrabold text-white">
                                {u.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : initials(u.fullName)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-slate-800 dark:text-slate-100">{u.fullName}</p>
                                <p className="truncate text-xs text-slate-500">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            {club ? (
                              <Link to={`/clubs/${club.id}`} className="font-bold text-violet-600 hover:underline dark:text-violet-400">
                                {club.name}
                              </Link>
                            ) : (
                              <Badge tone="amber">Unassigned</Badge>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{u.department}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-1.5">
                              <Link to="/head" className="btn btn-secondary !px-3 !py-1.5 !text-[11px]">
                                Their panel
                              </Link>
                              <button onClick={() => demoteHead(u)} className="btn btn-secondary !px-3 !py-1.5 !text-[11px]">
                                Demote
                              </button>
                              <button
                                onClick={() =>
                                  setConfirm({
                                    title: 'Delete club head?',
                                    message: `${u.fullName} will lose head access. Their clubs stay intact but unassigned.`,
                                    danger: true,
                                    confirmLabel: 'Delete',
                                    action: () => {
                                      deleteUser(u.id);
                                      toast.info('Club head deleted.', 'Removed');
                                    },
                                  })
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                aria-label={`Delete ${u.fullName}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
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

        {/* ========================== EVENTS ========================== */}
        {tab === 'events' && (
          <div className="animate-fade-in">
            <p className="mb-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {events.length} events across all clubs
            </p>
            {events.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No events yet" message="Club heads can create events from their console." />
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 dark:border-slate-800">
                      <th className="px-5 py-3.5 font-bold">Event</th>
                      <th className="px-5 py-3.5 font-bold">Club</th>
                      <th className="px-5 py-3.5 font-bold">Date</th>
                      <th className="px-5 py-3.5 font-bold">Registrations</th>
                      <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...events]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((e) => {
                        const club = clubs.find((c) => c.id === e.clubId);
                        const past = e.date < new Date().toISOString().slice(0, 10);
                        return (
                          <tr key={e.id} className="border-b border-slate-50 transition hover:bg-slate-50/70 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                            <td className="px-5 py-3.5">
                              <p className="font-bold text-slate-800 dark:text-slate-100">{e.title}</p>
                              <p className="text-xs text-slate-500">{e.venue}</p>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="font-semibold text-violet-600 dark:text-violet-400">{club?.name || '—'}</span>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-slate-600 dark:text-slate-300">{formatDate(e.date)}</p>
                              <Badge tone={past ? 'slate' : 'green'} className="mt-1">{past ? 'Past' : 'Upcoming'}</Badge>
                            </td>
                            <td className="px-5 py-3.5 font-bold text-slate-600 dark:text-slate-300">
                              {e.registeredUserIds?.length || 0}/{e.capacity}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() =>
                                  setConfirm({
                                    title: 'Delete event?',
                                    message: `"${e.title}" will be removed from the platform.`,
                                    danger: true,
                                    confirmLabel: 'Delete event',
                                    action: () => {
                                      deleteEvent(e.id);
                                      toast.info('Event deleted.', 'Removed');
                                    },
                                  })
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                aria-label={`Delete ${e.title}`}
                              >
                                <Trash2 size={15} />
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
      </div>

      {/* ======================= CREATE CLUB MODAL ======================= */}
      <CreateClubModal
        open={clubModal}
        onClose={() => setClubModal(false)}
        onCreate={(data) => {
          const club = createClub(data);
          setClubModal(false);
          toast.success(`${club.name} is live on the Explore page.`, 'Club created');
        }}
      />

      {/* ======================= ASSIGN HEAD MODAL ======================= */}
      <Modal
        open={Boolean(headModal)}
        onClose={() => setHeadModal(null)}
        title="Assign a club head"
        subtitle={`${headModal?.user?.fullName || ''} will get full club management access.`}
        size="sm"
      >
        <AssignHeadForm
          clubs={clubs}
          onAssign={(clubId) => promoteToHead(headModal.user, clubId)}
        />
      </Modal>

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
    <div className="rounded-2xl bg-slate-50 p-4 text-center dark:bg-slate-800/50">
      <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

function AssignHeadForm({ clubs, onAssign }) {
  const [clubId, setClubId] = useState('');
  const unassigned = clubs.filter((c) => !c.headId);

  return (
    <div className="space-y-4">
      {unassigned.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Every club already has a head. Demote an existing head first, or create a new club.
        </p>
      ) : (
        <>
          <FormField label="Club to manage" htmlFor="assign-club" required>
            <Select id="assign-club" value={clubId} onChange={(e) => setClubId(e.target.value)}>
              <option value="">Select club…</option>
              {unassigned.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => onAssign(null)}>
              Cancel
            </button>
            <button className="btn-primary" disabled={!clubId} onClick={() => onAssign(clubId)}>
              <Crown size={15} /> Assign as head
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CreateClubModal({ open, onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    category: 'other',
    tagline: '',
    description: '',
    location: '',
    email: '',
    image: CLUB_IMAGE_PRESETS[0],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Club name is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    await new Promise((r) => setTimeout(r, 450));
    onCreate({ ...form, name: form.name.trim() });
    setSaving(false);
    setForm({ name: '', category: 'other', tagline: '', description: '', location: '', email: '', image: CLUB_IMAGE_PRESETS[0] });
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new club" subtitle="It appears on the Explore Clubs page instantly." size="lg">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Club name" htmlFor="nc-name" error={errors.name} required className="sm:col-span-2">
            <Input id="nc-name" placeholder="e.g. Astra Astronomy Club" value={form.name} onChange={set('name')} error={errors.name} />
          </FormField>

          <FormField label="Category" htmlFor="nc-cat">
            <Select id="nc-cat" value={form.category} onChange={set('category')}>
              {CLUB_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Tagline" htmlFor="nc-tag">
            <Input id="nc-tag" placeholder="e.g. Look up. Way up." value={form.tagline} onChange={set('tagline')} />
          </FormField>

          <FormField label="Location" htmlFor="nc-loc">
            <Input id="nc-loc" placeholder="e.g. Rooftop Observatory" value={form.location} onChange={set('location')} />
          </FormField>

          <FormField label="Contact email" htmlFor="nc-email" error={errors.email}>
            <Input id="nc-email" type="email" placeholder="club@clubconnect.edu" value={form.email} onChange={set('email')} error={errors.email} />
          </FormField>

          <FormField label="Description" htmlFor="nc-desc" error={errors.description} required className="sm:col-span-2">
            <Textarea id="nc-desc" placeholder="What does this club do? Who is it for?" value={form.description} onChange={set('description')} error={errors.description} />
          </FormField>

          <FormField label="Club photo" className="sm:col-span-2" hint="Pick a stock photo or paste an image URL">
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {CLUB_IMAGE_PRESETS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, image: url }))}
                  aria-label="Choose club photo"
                  className={cx(
                    'h-14 overflow-hidden rounded-xl border-2 transition',
                    form.image === url ? 'border-violet-600 ring-2 ring-violet-600/30' : 'border-transparent hover:border-violet-300',
                  )}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <Input
              className="mt-2.5"
              placeholder="https://… custom image URL"
              value={form.image.startsWith('https://images.unsplash.com/photo-15') && !CLUB_IMAGE_PRESETS.includes(form.image) ? form.image : ''}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <ButtonLoader label="Creating…" /> : <><Plus size={16} /> Create club</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
