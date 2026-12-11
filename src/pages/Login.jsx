import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, LogIn, Sparkles, KeyRound, Mail, ShieldCheck, Crown, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField, { Input, PasswordInput } from '../components/common/FormField';
import Modal from '../components/common/Modal';
import { ButtonLoader } from '../components/common/Loader';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { IMAGES, demoAccounts } from '../data/seed';
import { validateEmail } from '../utils/helpers';

const ROLE_ICONS = { Student: UserRound, 'Club Head': Crown, Admin: ShieldCheck };

export default function Login() {
  const { login, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');

  const from = location.state?.from || null;

  const setField = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;
    if (!form.password) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const res = await login(form.email, form.password);
    if (!res.ok) {
      setErrors(res.errors || {});
      toast.error(res.errors?.email || res.errors?.password || 'Login failed', 'Unable to log in');
      return;
    }

    toast.success(`Welcome back, ${res.user.fullName.split(' ')[0]}!`, 'Logged in');
    const dest =
      from || (res.user.role === 'admin' ? '/admin' : res.user.role === 'head' ? '/head' : '/dashboard');
    navigate(dest, { replace: true });
  };

  const fillDemo = (acct) => {
    setForm({ email: acct.email, password: acct.password });
    setErrors({});
  };

  const sendReset = (e) => {
    e.preventDefault();
    const err = validateEmail(resetEmail);
    if (err) {
      setResetError(err);
      return;
    }
    setResetError('');
    setResetOpen(false);
    toast.success(`Password reset instructions sent to ${resetEmail.trim()}`, 'Check your inbox');
    setResetEmail('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      <div className="container-x grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        {/* Visual panel */}
        <div className="relative order-2 hidden overflow-hidden rounded-[2.5rem] border border-slate-200 shadow-soft dark:border-slate-800 lg:order-1 lg:block">
          <ImageWithFallback
            src={IMAGES.heroStudents}
            alt="Students collaborating on campus"
            className="h-[560px] w-full"
            imgClassName="h-full w-full object-cover"
            gradient="from-violet-600 via-indigo-600 to-blue-600"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8">
            <p className="font-display text-xl font-bold leading-snug text-white">
              “Club Connect turned our club admin chaos into three clicks.”
            </p>
            <p className="mt-3 text-sm font-semibold text-violet-300">
              Rahul Verma · President, Code Warriors
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold text-white/90">
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur">
                12+ clubs
              </span>
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur">
                1,000+ students
              </span>
              <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur">
                Role-based access
              </span>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="order-1 mx-auto w-full max-w-md lg:order-2">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
            <GraduationCap size={17} /> Back to home
          </Link>

          <div className="card p-6 sm:p-8 animate-fade-in-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
              <Sparkles size={11} /> Welcome back
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Log in to your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Access your clubs, applications, events and more.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <FormField label="Email address" htmlFor="login-email" error={errors.email} required>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@campus.edu"
                    value={form.email}
                    onChange={setField('email')}
                    error={errors.email}
                    className="pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Password" htmlFor="login-password" error={errors.password} required>
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={setField('password')}
                  error={errors.password}
                />
              </FormField>

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-violet-600" defaultChecked />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setResetOpen(true)}
                  className="text-sm font-bold text-violet-600 transition hover:text-violet-700 dark:text-violet-400"
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
                {loading ? <ButtonLoader label="Signing you in…" /> : <><LogIn size={17} /> Log in</>}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
              New here?{' '}
              <Link to="/signup" className="font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                Create an account
              </Link>
            </p>

            {/* Demo accounts */}
            <div className="mt-6 rounded-2xl border border-dashed border-violet-200 bg-violet-50/60 p-4 dark:border-violet-500/30 dark:bg-violet-500/5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                <KeyRound size={12} /> One-tap demo logins
              </p>
              <div className="mt-3 grid gap-2">
                {demoAccounts.map((acct) => {
                  const Icon = ROLE_ICONS[acct.label] || UserRound;
                  return (
                    <button
                      key={acct.email}
                      type="button"
                      onClick={() => fillDemo(acct)}
                      className="flex items-center justify-between rounded-xl border border-violet-100 bg-white px-3.5 py-2.5 text-left transition hover:border-violet-300 hover:shadow-sm dark:border-violet-500/20 dark:bg-slate-900"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-white">
                          <Icon size={14} />
                        </span>
                        <span>
                          <span className="block text-xs font-extrabold text-slate-800 dark:text-slate-100">
                            {acct.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {acct.email}
                          </span>
                        </span>
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">tap to fill →</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot password modal */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset your password"
        subtitle="We'll email you a secure reset link."
        size="sm"
      >
        <form onSubmit={sendReset} className="space-y-4">
          <FormField label="Email address" htmlFor="reset-email" error={resetError} required>
            <Input
              id="reset-email"
              type="email"
              placeholder="you@campus.edu"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value);
                setResetError('');
              }}
              error={resetError}
            />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Mail size={16} /> Send reset link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
