import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  Clock,
  Twitter,
  Instagram,
  Linkedin,
  Github,
  CheckCircle2,
  HelpCircle,
  Handshake,
} from 'lucide-react';
import { SectionHeading, Badge } from '../components/common/UI';
import FormField, { Input, Textarea, Select } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { ButtonLoader } from '../components/common/Loader';
import { read, write, STORAGE_KEYS } from '../services/storage';
import { uid } from '../utils/helpers';

const SUBJECTS = [
  'General question',
  'Club registration & verification',
  'Club head access request',
  'Bug report / technical issue',
  'Partnership or sponsorship',
  'Feedback & suggestions',
];

const CONTACT_CARDS = [
  {
    icon: Mail,
    title: 'Email us',
    value: 'support@clubconnect.edu',
    sub: 'Replies within 1 business day',
    href: 'mailto:support@clubconnect.edu',
    tone: 'from-violet-600 to-indigo-600',
  },
  {
    icon: Phone,
    title: 'Call us',
    value: '+91 1800 123 456',
    sub: 'Mon–Fri, 9 AM – 6 PM',
    href: 'tel:+911800123456',
    tone: 'from-blue-600 to-cyan-600',
  },
  {
    icon: MapPin,
    title: 'Visit us',
    value: 'Student Centre, North Campus',
    sub: 'Room 12, Ground Floor',
    href: 'https://maps.google.com/?q=Student+Centre+North+Campus',
    tone: 'from-rose-500 to-pink-600',
  },
];

const SOCIALS = [
  { icon: Twitter, label: 'Twitter / X', href: 'https://twitter.com' },
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
  { icon: Github, label: 'GitHub', href: 'https://github.com' },
];

const FAQS = [
  {
    q: 'How do I join a club?',
    a: 'Browse the Explore Clubs page, open a club and hit “Apply Now”. The club head reviews your application from their dashboard and you get notified the moment it is approved.',
  },
  {
    q: 'How do club heads get access?',
    a: 'Platform admins assign club heads from the Admin Dashboard. Assigned heads automatically get the Club Head console with applications, events, announcements and attendance tools.',
  },
  {
    q: 'Is my data safe?',
    a: 'This demo stores data locally in your browser (localStorage). The service layer is designed so Supabase or Firebase can be plugged in without changing any UI code.',
  },
];

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: SUBJECTS[0], message: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sentCount, setSentCount] = useState(() => (read(STORAGE_KEYS.newsletter, null) ? 0 : 0));

  const set = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Your name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address';
    if (!form.message.trim()) errs.message = 'Please write your message';
    else if (form.message.trim().length < 15) errs.message = 'Message should be at least 15 characters';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 700));

    // Persist the enquiry so it shows up in the admin's records (demo backend).
    const existing = read('contact_messages', []);
    write('contact_messages', [
      ...existing,
      { id: uid('msg'), ...form, createdAt: new Date().toISOString() },
    ]);

    setSending(false);
    setSentCount((c) => c + 1);
    toast.success(`Thanks ${form.name.split(' ')[0]} — we'll get back to you shortly.`, 'Message sent');
    setForm({ name: '', email: '', subject: SUBJECTS[0], message: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="container-x relative py-14 text-center">
          <Badge tone="violet">
            <MessageSquare size={11} /> We'd love to hear from you
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Contact us
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
            Questions about clubs, access, partnerships or a bug you found? Drop us a line — a real
            human replies.
          </p>
        </div>
      </section>

      <div className="container-x py-12">
        {/* Contact cards */}
        <div className="grid gap-5 md:grid-cols-3">
          {CONTACT_CARDS.map(({ icon: Icon, title, value, sub, href, tone }, i) => (
            <a
              key={title}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="group flex items-start gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white shadow-lg transition-transform group-hover:scale-110`}>
                <Icon size={21} />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{title}</p>
                <p className="mt-1 font-display text-base font-bold text-slate-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-400">
                  {value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          {/* Form */}
          <div className="lg:col-span-3">
            <div className="card p-6 sm:p-8 animate-fade-in-up">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                <Send size={19} className="text-violet-500" /> Send a message
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Fill the form and we'll email you back at the address provided.
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Your name" htmlFor="ct-name" error={errors.name} required>
                    <Input id="ct-name" placeholder="Jane Doe" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                  </FormField>
                  <FormField label="Email address" htmlFor="ct-email" error={errors.email} required>
                    <Input id="ct-email" type="email" placeholder="you@campus.edu" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                  </FormField>
                </div>

                <FormField label="Subject" htmlFor="ct-subject">
                  <Select id="ct-subject" value={form.subject} onChange={set('subject')}>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Message" htmlFor="ct-msg" error={errors.message} required hint={`${form.message.length} characters`}>
                  <Textarea
                    id="ct-msg"
                    placeholder="Tell us what's on your mind…"
                    value={form.message}
                    onChange={set('message')}
                    error={errors.message}
                    className="min-h-[150px]"
                  />
                </FormField>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                    <Clock size={13} /> Average reply time: under 24 hours
                    {sentCount > 0 && <span className="text-violet-600">· {sentCount} sent this session</span>}
                  </p>
                  <button type="submit" disabled={sending} className="btn-primary">
                    {sending ? <ButtonLoader label="Sending…" /> : <><Send size={16} /> Send message</>}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar: FAQ + socials */}
          <aside className="space-y-6 lg:col-span-2">
            <div className="card p-6 animate-fade-in-up">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                <HelpCircle size={17} className="text-blue-500" /> Quick answers
              </h2>
              <div className="mt-4 space-y-4">
                {FAQS.map((f) => (
                  <details key={f.q} className="group rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <summary className="cursor-pointer list-none text-sm font-bold text-slate-800 marker:hidden dark:text-slate-100">
                      <span className="flex items-center justify-between gap-2">
                        {f.q}
                        <span className="text-violet-500 transition group-open:rotate-45">+</span>
                      </span>
                    </summary>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div className="card p-6 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                <Handshake size={17} className="text-violet-500" /> Follow the campus
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Event drops, club calls and platform updates.
              </p>
              <div className="mt-4 flex gap-2.5">
                {SOCIALS.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:-translate-y-0.5 hover:border-violet-300 hover:text-violet-600 hover:shadow-md dark:border-slate-700 dark:text-slate-400 dark:hover:border-violet-600"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 p-4 text-white">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <CheckCircle2 size={15} /> Office hours
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-violet-100">
                  Mon – Fri · 9:00 AM – 6:00 PM<br />
                  Student Centre, Room 12
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
