import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Github,
  Twitter,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Clapperboard,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { write, read, STORAGE_KEYS } from '../../services/storage';

const QUICK_LINKS = [
  { to: '/clubs', label: 'Explore Clubs' },
  { to: '/events', label: 'Events' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

const CLUB_LINKS = [
  { to: '/clubs?category=coding', label: 'Code Warriors' },
  { to: '/clubs?category=robotics', label: 'RoboTech Society' },
  { to: '/clubs?category=sports', label: 'Strikers Sports' },
  { to: '/clubs?category=music', label: 'Rhythm Music Club' },
  { to: '/clubs?category=literary', label: 'PenCraft Literary' },
];

const SOCIALS = [
  { href: 'https://github.com', label: 'GitHub', Icon: Github },
  { href: 'https://twitter.com', label: 'Twitter', Icon: Twitter },
  { href: 'https://instagram.com', label: 'Instagram', Icon: Instagram },
  { href: 'https://linkedin.com', label: 'LinkedIn', Icon: Linkedin },
];

export default function Footer() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() => Boolean(read(STORAGE_KEYS.newsletter, null)));
  const [error, setError] = useState('');

  const subscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address');
      return;
    }
    setError('');
    write(STORAGE_KEYS.newsletter, { email: email.trim(), at: new Date().toISOString() });
    setSubscribed(true);
    setEmail('');
    toast.success('You are on the campus digest list!', 'Subscribed');
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="container-x relative py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 font-display text-sm font-extrabold text-white shadow-lg shadow-violet-600/30">
                CC
              </span>
              <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Club Connect
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              The complete club &amp; society management platform for campuses — discover, apply,
              organise and celebrate student life in one place.
            </p>
            <div className="mt-5 flex gap-2.5">
              {SOCIALS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:-translate-y-0.5 hover:border-violet-300 hover:text-violet-600 hover:shadow-md dark:border-slate-700 dark:text-slate-400 dark:hover:border-violet-600 dark:hover:text-violet-400"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm text-slate-500 transition hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Club links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              Top clubs
            </h4>
            <ul className="mt-4 space-y-2.5">
              {CLUB_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-sm text-slate-500 transition hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter + contact */}
          <div className="lg:col-span-4">
            <h4 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              Stay in the loop
            </h4>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Weekly digest of events, deadlines and club calls — straight to your inbox.
            </p>
            <form onSubmit={subscribe} className="mt-4">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@campus.edu"
                  aria-label="Email for newsletter"
                  className="input flex-1"
                />
                <button type="submit" className="btn-primary !px-4" aria-label="Subscribe">
                  {subscribed ? <CheckCircle2 size={17} /> : <Send size={16} />}
                </button>
              </div>
              {error && <p className="mt-1.5 text-xs font-semibold text-rose-500">{error}</p>}
              {subscribed && !error && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={13} /> You are subscribed — welcome aboard!
                </p>
              )}
            </form>
            <ul className="mt-5 space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-violet-500" /> support@clubconnect.edu
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-violet-500" /> +91 1800 123 456
              </li>
              <li className="flex items-center gap-2">
                <MapPin size={14} className="text-violet-500" /> Student Centre, North Campus
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:flex-row">
          <p className="flex items-center gap-1.5">
            <Clapperboard size={13} className="text-violet-500" /> © {new Date().getFullYear()} Club Connect
            — built for campus life.
          </p>
          <p>
            Made with <span className="text-rose-500">♥</span> for students, by students · Privacy ·
            Terms
          </p>
        </div>
      </div>
    </footer>
  );
}
