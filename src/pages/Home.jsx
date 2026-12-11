import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Users,
  CalendarCheck2,
  Building2,
  Trophy,
  Star,
  Play,
  CheckCircle2,
  Rocket,
  SearchCheck,
  HandHeart,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import ClubCard, { categoryMeta } from '../components/common/ClubCard';
import EventCard from '../components/common/EventCard';
import { SectionHeading, Badge } from '../components/common/UI';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { IMAGES, testimonials } from '../data/seed';
import { formatTime } from '../utils/helpers';

/** Animated counter that starts when scrolled into view. */
function CountUp({ to, suffix = '', duration = 1400 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(to * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [to, duration]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

const STATS = [
  { icon: Building2, label: 'Active clubs', value: 12, suffix: '+', tone: 'text-violet-400' },
  { icon: Users, label: 'Students engaged', value: 1400, suffix: '+', tone: 'text-blue-400' },
  { icon: CalendarCheck2, label: 'Events hosted', value: 590, suffix: '+', tone: 'text-emerald-400' },
  { icon: Trophy, label: 'Awards won', value: 146, suffix: '', tone: 'text-amber-400' },
];

const STEPS = [
  {
    icon: SearchCheck,
    title: 'Discover clubs',
    text: 'Browse 12+ verified clubs by category — coding, robotics, sports, music, drama and more.',
  },
  {
    icon: HandHeart,
    title: 'Apply & get approved',
    text: 'Send one application. Club heads review, approve and assign your role in the dashboard.',
  },
  {
    icon: Rocket,
    title: 'Show up & shine',
    text: 'Register for events, get announcements, mark attendance and build your campus résumé.',
  },
];

const CATEGORY_TICKER = [
  '💻 Coding', '🤖 Robotics', '⚽ Sports', '🎵 Music', '💃 Dance',
  '📷 Photography', '🎭 Drama', '🎉 Cultural', '📖 Literary', '✨ Debate & more',
];

export default function Home() {
  const { clubs, upcomingEvents, memberCount } = useData();

  const featured = clubs.filter((c) => c.featured).slice(0, 6);
  const popular = (featured.length >= 3 ? featured : clubs).slice(0, 6);
  const events = upcomingEvents.slice(0, 3);

  return (
    <div className="overflow-hidden">
      {/* ============================= HERO ============================= */}
      <section className="relative isolate bg-slate-50 dark:bg-slate-950">
        <div className="blob -left-24 -top-24 h-96 w-96 bg-violet-500/30" />
        <div className="blob -right-20 top-40 h-[26rem] w-[26rem] bg-blue-500/30" />
        <div className="blob bottom-0 left-1/3 h-72 w-72 bg-indigo-500/20" />

        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700 shadow-sm dark:border-violet-500/30 dark:bg-slate-900 dark:text-violet-300">
              <Sparkles size={13} /> Campus life, organized
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Find your tribe.
              <br />
              <span className="gradient-text">Build your campus story.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Club Connect brings every club, society, event and announcement of your university into
              one beautiful platform — apply once, participate everywhere.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/clubs" className="btn-primary !px-7 !py-3.5 !text-base">
                Explore clubs <ArrowRight size={18} />
              </Link>
              <Link to="/signup" className="btn-secondary !px-7 !py-3.5 !text-base">
                <Play size={17} /> Join free
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
              <div className="flex -space-x-3">
                {testimonials.map((t) => (
                  <ImageWithFallback
                    key={t.name}
                    src={t.avatar}
                    alt={t.name}
                    className="h-9 w-9 rounded-full border-2 border-white shadow-md dark:border-slate-950"
                    imgClassName="h-full w-full rounded-full object-cover"
                    gradient="from-violet-600 to-blue-600"
                  />
                ))}
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-r from-violet-600 to-blue-600 text-[10px] font-extrabold text-white shadow-md dark:border-slate-950">
                  +1k
                </span>
              </div>
              <div>
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Loved by <span className="text-slate-700 dark:text-slate-200">1,400+ students</span>
                </p>
              </div>
            </div>
          </div>

          {/* Hero collage */}
          <div className="relative mx-auto hidden h-[480px] w-full max-w-xl lg:block">
            <div className="absolute right-0 top-0 w-[62%] animate-fade-in-up overflow-hidden rounded-[2rem] border border-white/60 shadow-2xl dark:border-slate-800" style={{ animationDelay: '120ms' }}>
              <ImageWithFallback
                src={IMAGES.heroStudents}
                alt="Students studying together"
                className="h-64 w-full"
                imgClassName="h-full w-full object-cover"
                gradient="from-violet-600 to-blue-600"
              />
            </div>
            <div className="absolute bottom-16 left-0 w-[58%] animate-fade-in-up overflow-hidden rounded-[2rem] border border-white/60 shadow-2xl dark:border-slate-800" style={{ animationDelay: '260ms' }}>
              <ImageWithFallback
                src={IMAGES.teamWork}
                alt="Team collaborating"
                className="h-56 w-full"
                imgClassName="h-full w-full object-cover"
                gradient="from-indigo-600 to-blue-600"
              />
            </div>
            <div className="absolute bottom-0 right-6 w-[52%] animate-fade-in-up overflow-hidden rounded-[2rem] border border-white/60 shadow-2xl dark:border-slate-800" style={{ animationDelay: '400ms' }}>
              <ImageWithFallback
                src={IMAGES.graduation}
                alt="Campus celebration"
                className="h-44 w-full"
                imgClassName="h-full w-full object-cover"
                gradient="from-fuchsia-600 to-violet-600"
              />
            </div>

            {/* Floating stat card */}
            <div className="absolute -left-4 top-8 animate-float rounded-2xl border border-slate-100 bg-white/95 p-4 shadow-2xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">This week</p>
              <p className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                28 events
              </p>
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">▲ 12% vs last week</p>
            </div>
            <div className="absolute bottom-24 right-0 animate-float rounded-2xl border border-slate-100 bg-white/95 p-4 shadow-2xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/95" style={{ animationDelay: '1.2s' }}>
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                <CheckCircle2 size={14} className="text-emerald-500" /> Application approved
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Code Warriors · Member</p>
            </div>
          </div>
        </div>

        {/* Category ticker */}
        <div className="relative border-y border-slate-200/70 bg-white/70 py-3.5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap will-change-transform">
            {[...CATEGORY_TICKER, ...CATEGORY_TICKER].map((c, i) => (
              <span key={i} className="text-sm font-bold text-slate-500 dark:text-slate-400">
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== POPULAR CLUBS ========================== */}
      <section className="container-x py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Popular clubs"
            title="Campus communities students love"
            subtitle="From hackathons to stage lights — find the club that fits your vibe and apply in seconds."
          />
          <Link to="/clubs" className="btn-secondary mb-8">
            View all clubs <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((club, i) => (
            <ClubCard key={club.id} club={club} memberCount={memberCount(club)} index={i} />
          ))}
        </div>
      </section>

      {/* ========================== UPCOMING EVENTS ========================== */}
      <section className="bg-gradient-to-b from-white via-violet-50/40 to-white py-16 dark:from-slate-950 dark:via-violet-950/20 dark:to-slate-950 sm:py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Upcoming events"
              title="What's happening on campus"
              subtitle="Workshops, showdowns, showcases and sundowns — register before the clock runs out."
            />
            <Link to="/events" className="btn-secondary mb-8">
              All events <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, i) => (
              <EventCard key={event.id} event={event} club={clubs.find((c) => c.id === event.clubId)} index={i} />
            ))}
            {events.length === 0 && (
              <p className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                No upcoming events yet — check back soon!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ========================== STATS BAND ========================== */}
      <section className="relative overflow-hidden bg-slate-950 py-16">
        <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="container-x relative grid grid-cols-2 gap-8 lg:grid-cols-4">
          {STATS.map(({ icon: Icon, label, value, suffix, tone }) => (
            <div key={label} className="text-center">
              <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ${tone}`}>
                <Icon size={22} />
              </span>
              <p className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl">
                <CountUp to={value} suffix={suffix} />
              </p>
              <p className="mt-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================== HOW IT WORKS ========================== */}
      <section className="container-x py-16 sm:py-20">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps to your best semester"
          subtitle="No more WhatsApp groups, paper forms or missed notices. Everything lives in Club Connect."
          center
        />
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="group relative rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <span className="absolute right-6 top-5 font-display text-5xl font-extrabold text-slate-100 transition group-hover:text-violet-100 dark:text-slate-800 dark:group-hover:text-violet-950">
                0{i + 1}
              </span>
              <span className="relative flex h-13 w-13 h-[3.25rem] w-[3.25rem] items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white shadow-lg shadow-violet-600/30 transition-transform duration-300 group-hover:scale-110">
                <Icon size={22} />
              </span>
              <h3 className="relative mt-5 font-display text-lg font-extrabold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================== TESTIMONIALS ========================== */}
      <section className="bg-white py-16 dark:bg-slate-900/40 sm:py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="Testimonials"
            title="Students & heads say it best"
            center
          />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <figure
                key={t.name}
                className="relative rounded-3xl border border-slate-200/80 bg-slate-50 p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <span className="font-display text-6xl font-extrabold leading-none text-violet-200 dark:text-violet-900">
                  “
                </span>
                <blockquote className="-mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <ImageWithFallback
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full"
                    imgClassName="h-full w-full rounded-full object-cover"
                    gradient="from-violet-600 to-blue-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                  <div className="ml-auto flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} size={13} fill="currentColor" />
                    ))}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== CTA ========================== */}
      <section className="container-x py-16">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 px-8 py-14 text-center shadow-2xl shadow-violet-600/25 sm:px-14">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-blue-300/20 blur-2xl" />

          <Badge tone="gradient" className="!bg-white/15 !text-white ring-1 ring-white/30">
            Free forever for students
          </Badge>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your campus has 12+ clubs waiting for you.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-violet-100 sm:text-base">
            Create your account, apply to clubs, register for events and never miss an announcement
            again.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/signup" className="btn !bg-white !text-violet-700 hover:!bg-violet-50 !px-8 !py-3.5 !text-base shadow-xl">
              Get started free <ArrowRight size={18} />
            </Link>
            <Link to="/events" className="btn border border-white/40 bg-white/10 !px-8 !py-3.5 !text-base text-white backdrop-blur hover:bg-white/20">
              Browse events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
