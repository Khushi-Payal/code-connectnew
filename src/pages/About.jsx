import { Link } from 'react-router-dom';
import {
  Target,
  Eye,
  Rocket,
  Users,
  ShieldCheck,
  Zap,
  HeartHandshake,
  ArrowRight,
  Code2,
  Sparkles,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react';
import { SectionHeading, Badge, StatCard } from '../components/common/UI';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { IMAGES, testimonials } from '../data/seed';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Verified campus life',
    text: 'Every club and club head is verified by Student Affairs, so you always know who you are joining.',
  },
  {
    icon: Zap,
    title: 'Zero-friction participation',
    text: 'Applications, event registration and attendance take seconds — not paperwork.',
  },
  {
    icon: HeartHandshake,
    title: 'Belonging by design',
    text: 'Recommendations, announcements and role badges help every student find their people.',
  },
];

const BENEFITS = [
  'One account for every club, event and workshop on campus',
  'Role-based dashboards for students, club heads and admins',
  'Real-time application approvals with notifications',
  'Event registration, capacity control and attendance marking',
  'Announcement publishing that reaches members instantly',
  'Light & dark mode, mobile-first responsive interface',
];

const TEAM = [
  { name: 'Aarav Mehta', role: 'Product & UX', note: 'Design student, 4 years in student councils', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80' },
  { name: 'Ishita Rao', role: 'Frontend engineering', note: 'React, motion design, accessibility', avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80' },
  { name: 'Kabir Sethi', role: 'Community & ops', note: 'Ex-club president, event logistics pro', avatar: 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=200&q=80' },
  { name: 'Neha Joshi', role: 'Content & docs', note: 'Campus magazine editor-in-chief', avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=200&q=80' },
];

const MILESTONES = [
  { year: '2023', title: 'The problem', text: 'Spreadsheets, WhatsApp groups and lost paper forms made club admin miserable.' },
  { year: '2024', title: 'Prototype', text: 'A student team shipped the first Club Connect prototype for 3 clubs.' },
  { year: '2025', title: 'Campus-wide', text: 'Rolled out to 12+ clubs and 1,400+ students with role-based access.' },
  { year: '2026', title: 'You are here', text: 'A complete club & society management platform — ready for your campus.' },
];

export default function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-700">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-in-up">
            <Badge tone="gradient" className="!bg-white/15 !text-white ring-1 ring-white/30">
              <Sparkles size={11} /> About Club Connect
            </Badge>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              We make campus feel smaller — in the best way.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-violet-100 sm:text-base">
              Club Connect is a complete club &amp; society management platform built by students,
              for students. We replace scattered spreadsheets and group chats with one beautiful,
              role-based system for the entire campus.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/signup" className="btn !bg-white !text-violet-700 hover:!bg-violet-50 !px-7 !py-3.5">
                Join the platform <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 !px-7 !py-3.5">
                Talk to us
              </Link>
            </div>
          </div>

          <div className="relative hidden h-[380px] lg:block">
            <div className="absolute right-0 top-0 w-[64%] overflow-hidden rounded-[2rem] border border-white/30 shadow-2xl">
              <ImageWithFallback src={IMAGES.heroCampus} alt="Campus building" className="h-56 w-full" imgClassName="h-full w-full object-cover" gradient="from-white/40 to-white/10" />
            </div>
            <div className="absolute bottom-0 left-0 w-[58%] overflow-hidden rounded-[2rem] border border-white/30 shadow-2xl">
              <ImageWithFallback src={IMAGES.collaboration} alt="Students collaborating" className="h-52 w-full" imgClassName="h-full w-full object-cover" gradient="from-white/40 to-white/10" />
            </div>
            <div className="absolute bottom-10 right-6 animate-float rounded-2xl bg-white/95 p-4 shadow-2xl backdrop-blur dark:bg-slate-900/95">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Platform uptime</p>
              <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">99.9%</p>
              <p className="text-xs font-semibold text-emerald-600">All systems operational</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-x py-16">
        {/* Mission & vision */}
        <div className="grid gap-6 md:grid-cols-2">
          <MissionCard
            icon={Target}
            eyebrow="Our mission"
            title="Give every student a place to belong"
            text="We want joining a club to take less than a minute — and running one to take minutes a week, not evenings. Club Connect removes the friction between curiosity and participation."
            className="animate-fade-in-up"
          />
          <MissionCard
            icon={Eye}
            eyebrow="Our vision"
            title="The operating system of campus life"
            text="A university where every workshop, rehearsal, match and rehearsal notice flows through one trusted platform — and every student's growth is visible, verifiable and celebrated."
            className="animate-fade-in-up"
            delay={120}
          />
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Active students" value="1,400+" hint="Across 12+ clubs" tone="violet" />
          <StatCard icon={Rocket} label="Events hosted" value="590+" hint="And counting" tone="blue" />
          <StatCard icon={ShieldCheck} label="Verified heads" value="15" hint="Role-based access" tone="green" />
          <StatCard icon={GraduationCap} label="Departments" value="10" hint="Campus-wide reach" tone="amber" />
        </div>

        {/* Values */}
        <section className="mt-20">
          <SectionHeading eyebrow="What we believe" title="Built on three simple values" center />
          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/30">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-lg font-extrabold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Project details / benefits */}
        <section className="mt-20 grid gap-8 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-violet-50 to-blue-50 p-8 dark:border-slate-800 dark:from-violet-950/40 dark:to-blue-950/40 animate-fade-in-up">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 shadow-sm dark:bg-slate-900 dark:text-violet-300">
              <Code2 size={12} /> Project details
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              A modern React platform, end to end
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Club Connect is a multi-page React application with React Router navigation, reusable
              component libraries, protected role-based routes, localStorage persistence (a drop-in
              layer for Supabase/Firebase), toast notifications, loading states and a fully responsive
              purple-blue-white design system with light &amp; dark themes.
            </p>
            <ul className="mt-5 space-y-2.5">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" /> {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Timeline */}
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up" style={{ animationDelay: '140ms' }}>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">Our journey</h2>
            <ol className="mt-6 space-y-6 border-l-2 border-violet-100 pl-6 dark:border-violet-900/50">
              {MILESTONES.map((m) => (
                <li key={m.year} className="relative">
                  <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 ring-4 ring-violet-100 dark:ring-violet-950" />
                  <p className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">{m.year}</p>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">{m.title}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{m.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Team */}
        <section className="mt-20">
          <SectionHeading
            eyebrow="Meet the team"
            title="Students behind the platform"
            subtitle="A small crew of designers, developers and organisers who lived the problem first."
            center
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, i) => (
              <div
                key={member.name}
                className="group rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <ImageWithFallback
                  src={member.avatar}
                  alt={member.name}
                  className="mx-auto h-24 w-24 rounded-full"
                  imgClassName="h-full w-full rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
                  gradient="from-violet-600 to-blue-600"
                />
                <h3 className="mt-4 font-display text-base font-extrabold text-slate-900 dark:text-white">{member.name}</h3>
                <p className="text-sm font-bold text-violet-600 dark:text-violet-400">{member.role}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{member.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonial strip */}
        <section className="mt-20 rounded-[2.5rem] bg-slate-950 p-8 sm:p-12">
          <SectionHeading eyebrow="Why it matters" title="Real feedback from campus" center className="[&_h2]:text-white [&_p]:text-slate-400" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
                <blockquote className="text-sm leading-relaxed text-slate-300">“{t.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <ImageWithFallback src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full" imgClassName="h-full w-full rounded-full object-cover" gradient="from-violet-600 to-blue-600" />
                  <div>
                    <p className="text-sm font-bold text-white">{t.name}</p>
                    <p className="text-xs text-slate-400">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-16 text-center">
          <div className="mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
              <HeartHandshake size={12} /> Ready when you are
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Bring your campus onto Club Connect
            </h2>
            <p className="mt-3 text-sm text-slate-500 sm:text-base dark:text-slate-400">
              Create a student account in under a minute — or contact us to roll it out for your
              university.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/signup" className="btn-primary !px-7 !py-3.5">
                Get started free <ArrowRight size={17} />
              </Link>
              <Link to="/contact" className="btn-secondary !px-7 !py-3.5">
                Contact the team
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function MissionCard({ icon: Icon, eyebrow, title, text, className = '', delay = 0 }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900 ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-violet-500/10 blur-2xl" />
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/30">
        <Icon size={22} />
      </span>
      <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">{eyebrow}</p>
      <h2 className="mt-1.5 font-display text-xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
    </div>
  );
}
