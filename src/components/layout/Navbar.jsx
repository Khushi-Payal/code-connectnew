import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  LogOut,
  LayoutDashboard,
  Users,
  UserRound,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  Crown,
  CheckCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cx, initials, timeAgo } from '../../utils/helpers';
import ImageWithFallback from '../common/ImageWithFallback';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/clubs', label: 'Explore Clubs' },
  { to: '/events', label: 'Events' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { myNotifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useData();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);

  const menuRef = useRef(null);
  const bellRef = useRef(null);

  // Close overlays on route change.
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    setBellOpen(false);
  }, [location.pathname]);

  // Glass effect after scrolling.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdowns on outside click / escape.
  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setBellOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const dashboardPath =
    currentUser?.role === 'admin' ? '/admin' : currentUser?.role === 'head' ? '/head' : '/dashboard';

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out.', 'Signed out');
    navigate('/');
  };

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled || mobileOpen
          ? 'border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2.5" aria-label="Club Connect home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 font-display text-sm font-extrabold text-white shadow-lg shadow-violet-600/30 transition-transform duration-300 group-hover:rotate-6">
            CC
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Club Connect
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
              Campus Life, Organized
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cx(
                  'rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-violet-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-violet-400"
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {currentUser && (
            <div className="relative" ref={bellRef}>
              <button
                onClick={() => {
                  setBellOpen((v) => !v);
                  setMenuOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-violet-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-violet-400"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-1 text-[9px] font-extrabold text-white shadow">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 top-12 w-[330px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">Notifications</p>
                    <button
                      onClick={markAllNotificationsRead}
                      className="flex items-center gap-1 text-xs font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400"
                    >
                      <CheckCheck size={13} /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto scrollbar-thin">
                    {myNotifications.length === 0 && (
                      <p className="px-4 py-8 text-center text-sm text-slate-400">You're all caught up 🎉</p>
                    )}
                    {myNotifications.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={cx(
                          'flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-800/50',
                          !n.read && 'bg-violet-50/60 dark:bg-violet-500/5',
                        )}
                      >
                        <span
                          className={cx(
                            'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                            n.read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-gradient-to-r from-violet-600 to-blue-600',
                          )}
                        />
                        <span className="min-w-0">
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
                  </div>
                  <Link
                    to={dashboardPath}
                    className="block border-t border-slate-100 px-4 py-2.5 text-center text-xs font-bold text-violet-600 hover:bg-violet-50 dark:border-slate-800 dark:text-violet-400 dark:hover:bg-violet-500/10"
                  >
                    View dashboard
                  </Link>
                </div>
              )}
            </div>
          )}

          {currentUser ? (
            <>
              {/* User menu (desktop) */}
              <div className="relative hidden sm:block" ref={menuRef}>
                <button
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setBellOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-violet-600"
                >
                  {currentUser.avatar ? (
                    <ImageWithFallback
                      src={currentUser.avatar}
                      alt={currentUser.fullName}
                      className="h-7 w-7 shrink-0 rounded-lg"
                      imgClassName="h-full w-full rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-[11px] font-extrabold text-white">
                      {initials(currentUser.fullName)}
                    </span>
                  )}
                  <span className="max-w-[110px] truncate text-sm font-bold text-slate-700 dark:text-slate-200">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                  <ChevronDown size={15} className="text-slate-400" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-scale-in dark:border-slate-700 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {currentUser.fullName}
                      </p>
                      <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                        {currentUser.role === 'admin' ? (
                          <>
                            <ShieldCheck size={10} /> Admin
                          </>
                        ) : currentUser.role === 'head' ? (
                          <>
                            <Crown size={10} /> Club Head
                          </>
                        ) : (
                          <>Student</>
                        )}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <MenuLink to={dashboardPath} icon={LayoutDashboard}>
                        Dashboard
                      </MenuLink>
                      <MenuLink to="/my-clubs" icon={Users}>
                        My Clubs
                      </MenuLink>
                      <MenuLink to="/profile" icon={UserRound}>
                        Profile
                      </MenuLink>
                      {(currentUser.role === 'head' || currentUser.role === 'admin') && (
                        <MenuLink to="/head" icon={Crown}>
                          Club Head Panel
                        </MenuLink>
                      )}
                      {currentUser.role === 'admin' && (
                        <MenuLink to="/admin" icon={ShieldCheck}>
                          Admin Panel
                        </MenuLink>
                      )}
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Avatar button (mobile) */}
              <Link
                to={dashboardPath}
                className="sm:hidden"
                aria-label="Dashboard"
              >
                {currentUser.avatar ? (
                  <ImageWithFallback
                    src={currentUser.avatar}
                    alt={currentUser.fullName}
                    className="h-9 w-9 rounded-xl"
                    imgClassName="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-extrabold text-white">
                    {initials(currentUser.fullName)}
                  </span>
                )}
              </Link>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-secondary !py-2">
                Log in
              </Link>
              <Link to="/signup" className="btn-primary !py-2">
                Sign up
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white/95 backdrop-blur-xl animate-fade-in dark:border-slate-800 dark:bg-slate-950/95 lg:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cx(
                    'rounded-xl px-4 py-3 text-sm font-semibold transition',
                    isActive
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              {currentUser ? (
                <div className="flex flex-col gap-2">
                  <Link to={dashboardPath} className="btn-primary">
                    <LayoutDashboard size={16} /> My Dashboard
                  </Link>
                  <button onClick={handleLogout} className="btn-secondary text-rose-600">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" className="btn-secondary">
                    Log in
                  </Link>
                  <Link to="/signup" className="btn-primary">
                    <Sparkles size={16} /> Create account
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuLink({ to, icon: Icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cx(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
          isActive
            ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800',
        )
      }
    >
      <Icon size={16} /> {children}
    </NavLink>
  );
}
