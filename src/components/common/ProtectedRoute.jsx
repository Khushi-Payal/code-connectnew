import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

/**
 * Guards routes by authentication and (optionally) by role.
 * <ProtectedRoute roles={['admin']}>…</ProtectedRoute>
 */
export default function ProtectedRoute({ children, roles }) {
  const { currentUser, booting } = useAuth();
  const location = useLocation();

  if (booting) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-xl border-[3px] border-violet-200 border-t-violet-600 dark:border-slate-700 dark:border-t-violet-500" />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (roles && !roles.includes(currentUser.role)) {
    return <AccessDenied allowed={roles} />;
  }

  return children;
}

function AccessDenied({ allowed = [] }) {
  const { currentUser } = useAuth();
  const home =
    currentUser?.role === 'admin' ? '/admin' : currentUser?.role === 'head' ? '/head' : '/dashboard';

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-xl shadow-rose-500/30 animate-scale-in">
        <ShieldAlert size={36} />
      </div>
      <h1 className="mt-6 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
        Access denied
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        This area is restricted to{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{allowed.join(', ') || 'authorized'}</span>{' '}
        accounts. You are signed in as{' '}
        <span className="font-semibold text-violet-600 dark:text-violet-400">{currentUser?.role}</span>.
      </p>
      <Link to={home} className="btn-primary mt-6">
        <ArrowLeft size={16} /> Go to my dashboard
      </Link>
    </div>
  );
}
