// ---------- Generic helpers ----------

export function cx(...args) {
  return args.filter(Boolean).join(' ');
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function slugify(text = '') {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

// ---------- Dates ----------

const DAY = 24 * 60 * 60 * 1000;

export function daysFromNow(days = 0, hour = 10, minute = 0) {
  const d = new Date(Date.now() + days * DAY);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function toISODate(dateLike) {
  const d = new Date(dateLike);
  return d.toISOString().slice(0, 10);
}

export function formatDate(dateLike, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateLike) return '—';
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', opts);
}

export function formatTime(timeLike) {
  if (!timeLike) return '—';
  if (/^\d{2}:\d{2}$/.test(timeLike)) {
    const [h, m] = timeLike.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  return timeLike;
}

export function isUpcoming(dateLike) {
  const d = new Date(dateLike);
  return d.getTime() >= Date.now() - DAY; // allow "today" events
}

export function timeAgo(dateLike) {
  const d = new Date(dateLike);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d, { day: 'numeric', month: 'short' });
}

export function countdown(dateLike) {
  const diff = new Date(dateLike).getTime() - Date.now();
  if (diff <= 0) return 'Happening now';
  const days = Math.floor(diff / DAY);
  const hrs = Math.floor((diff % DAY) / 3600000);
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} to go`;
  if (hrs > 0) return `${hrs} hr${hrs > 1 ? 's' : ''} to go`;
  return 'Starting soon';
}

// ---------- Validation ----------

export function validateEmail(email = '') {
  if (!email.trim()) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address';
  return '';
}

export function validatePassword(password = '') {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return '';
}

export function validateRequired(value, label = 'This field') {
  if (!value || !String(value).trim()) return `${label} is required`;
  return '';
}

// ---------- Misc ----------

export function classNames(...args) {
  return cx(...args);
}

/** Inline gradient style (dynamic values can't be Tailwind classes). */
export function gradientStyle(from = '#6d3df0', to = '#3b82f6') {
  return { backgroundImage: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` };
}

export function truncate(text = '', max = 120) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export function groupBy(list, keyFn) {
  return list.reduce((acc, item) => {
    const k = keyFn(item);
    (acc[k] ||= []).push(item);
    return acc;
  }, {});
}
