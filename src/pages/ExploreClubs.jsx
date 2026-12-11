import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, LayoutGrid, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';
import ClubCard, { CATEGORY_META, categoryMeta } from '../components/common/ClubCard';
import { SectionHeading, EmptyState } from '../components/common/UI';
import { CardSkeleton } from '../components/common/Loader';
import { cx } from '../utils/helpers';

const SORTS = [
  { id: 'popular', label: 'Most popular' },
  { id: 'az', label: 'A – Z' },
  { id: 'newest', label: 'Newest' },
];

export default function ExploreClubs() {
  const { clubs, memberCount } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState('popular');
  const [loading, setLoading] = useState(true);

  // Simulated initial load (shows shimmer skeletons briefly).
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  // Keep URL in sync with the selected category (footer deep-links use it).
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (category && category !== 'all') next.set('category', category);
    else next.delete('category');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const categories = useMemo(() => {
    const counts = clubs.reduce((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {});
    return [
      { id: 'all', label: 'All clubs', emoji: '🌟', count: clubs.length },
      ...Object.keys(CATEGORY_META)
        .filter((id) => counts[id])
        .map((id) => ({ id, ...CATEGORY_META[id], count: counts[id] })),
    ];
  }, [clubs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = clubs.filter((c) => {
      const matchesCat = category === 'all' || c.category === category;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'az') return a.name.localeCompare(b.name);
      if (sort === 'newest') return Number(b.founded || 0) - Number(a.founded || 0);
      return memberCount(b) - memberCount(a);
    });
    return list;
  }, [clubs, query, category, sort, memberCount]);

  const clearAll = () => {
    setQuery('');
    setCategory('all');
    setSort('popular');
  };

  const hasFilters = query || category !== 'all' || sort !== 'popular';

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-violet-700 via-indigo-700 to-blue-700 dark:border-slate-800">
        <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="container-x relative py-14 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
            <Sparkles size={12} /> {clubs.length} clubs &amp; counting
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Explore clubs &amp; societies
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-violet-100 sm:text-base">
            Search by name, vibe or skill — filter by category and find the community that feels like
            home.
          </p>

          {/* Search bar */}
          <div className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clubs, tags or activities…"
                aria-label="Search clubs"
                className="input !rounded-2xl !border-white/20 !bg-white/95 pl-11 !py-3.5 shadow-xl dark:!bg-slate-900/95"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="relative">
              <SlidersHorizontal size={16} className="absolute left-3.5 top-1/2 hidden -translate-y-1/2 text-slate-400 sm:block" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort clubs"
                className="input w-full !rounded-2xl !border-white/20 !bg-white/95 !py-3.5 pl-4 font-semibold shadow-xl dark:!bg-slate-900/95 sm:pl-10"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <div className="container-x py-10">
        {/* Category chips */}
        <div className="flex flex-wrap gap-2.5">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={cx(
                'flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all duration-200',
                category === c.id
                  ? 'border-transparent bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-violet-600',
              )}
            >
              {c.emoji} {c.label}
              <span
                className={cx(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold',
                  category === c.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                )}
              >
                {c.count}
              </span>
            </button>
          ))}
        </div>

        {/* Result meta */}
        <div className="mt-7 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Showing <span className="text-slate-800 dark:text-slate-100">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'club' : 'clubs'}
            {category !== 'all' && ` in ${categoryMeta(category).label}`}
            {query && ` for “${query}”`}
          </p>
          {hasFilters && (
            <button onClick={clearAll} className="flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
              <X size={13} /> Clear filters
            </button>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No clubs match your search"
            message="Try a different keyword or clear the filters to see all clubs on campus."
            action={
              <button onClick={clearAll} className="btn-primary">
                Reset filters
              </button>
            }
            className="mt-6"
          />
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((club, i) => (
              <ClubCard key={club.id} club={club} memberCount={memberCount(club)} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
