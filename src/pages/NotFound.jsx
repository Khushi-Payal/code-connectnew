import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="relative">
        <span className="font-display text-[7rem] font-extrabold leading-none tracking-tighter text-transparent sm:text-[9rem] bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 bg-clip-text opacity-90">
          404
        </span>
        <span className="absolute inset-0 flex items-center justify-center animate-float">
          <Compass size={44} className="text-violet-500/70" />
        </span>
      </div>
      <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
        This page wandered off campus
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        The link may be broken or the page was moved. Let's get you back to club life.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <Home size={16} /> Back to home
        </Link>
        <button onClick={() => window.history.back()} className="btn-secondary">
          <ArrowLeft size={16} /> Go back
        </button>
        <Link to="/clubs" className="btn-ghost">
          Explore clubs
        </Link>
      </div>
    </div>
  );
}
