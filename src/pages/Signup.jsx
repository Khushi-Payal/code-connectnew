import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  GraduationCap,
  CheckCircle2,
  ShieldCheck,
  CalendarCheck,
  Users,
  BadgeCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField, { Input, PasswordInput, Select } from '../components/common/FormField';
import { ButtonLoader } from '../components/common/Loader';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { IMAGES } from '../data/seed';
import { validateEmail, validatePassword } from '../utils/helpers';

const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Comm.',
  'Mechanical Engineering',
  'Civil Engineering',
  'Literature',
  'Performing Arts',
  'Business Studies',
  'Mathematics & Statistics',
  'Physics',
  'Student Affairs',
  'Other',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Faculty'];

const PERKS = [
  { icon: Users, text: 'Join unlimited clubs & societies' },
  { icon: CalendarCheck, text: 'Register for events in one tap' },
  { icon: BadgeCheck, text: 'Track applications & roles' },
  { icon: ShieldCheck, text: 'Role-based student accounts' },
];

export default function Signup() {
  const { signup, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    studentId: '',
    department: '',
    year: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  const setField = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const validateClient = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    const emailErr = validateEmail(form.email);
    if (emailErr) errs.email = emailErr;
    if (!form.studentId.trim()) errs.studentId = 'Student ID is required';
    if (!form.department) errs.department = 'Select your department';
    if (!form.year) errs.year = 'Select your year';
    const pwErr = validatePassword(form.password);
    if (pwErr) errs.password = pwErr;
    else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateClient()) return;

    const res = await signup(form);
    if (!res.ok) {
      setErrors(res.errors || {});
      toast.error(Object.values(res.errors || {})[0] || 'Signup failed', 'Could not create account');
      return;
    }

    toast.success('Your student account is ready — welcome to Club Connect!', 'Account created');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      <div className="container-x grid items-start gap-10 py-10 lg:grid-cols-12 lg:py-16">
        {/* Form */}
        <div className="lg:col-span-7">
          <div className="mx-auto max-w-2xl">
            <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
              <GraduationCap size={17} /> Back to home
            </Link>

            <div className="card p-6 sm:p-8 animate-fade-in-up">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                <UserPlus size={11} /> Free for students
              </span>
              <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                Create your account
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                One account for every club, event and opportunity on campus.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Full name" htmlFor="su-name" error={errors.fullName} required className="sm:col-span-2">
                    <Input
                      id="su-name"
                      placeholder="e.g. Aarav Sharma"
                      value={form.fullName}
                      onChange={setField('fullName')}
                      error={errors.fullName}
                      autoComplete="name"
                    />
                  </FormField>

                  <FormField label="Email address" htmlFor="su-email" error={errors.email} required className="sm:col-span-2">
                    <Input
                      id="su-email"
                      type="email"
                      placeholder="you@campus.edu"
                      value={form.email}
                      onChange={setField('email')}
                      error={errors.email}
                      autoComplete="email"
                    />
                  </FormField>

                  <FormField label="Student ID" htmlFor="su-sid" error={errors.studentId} required>
                    <Input
                      id="su-sid"
                      placeholder="e.g. CS-2024-042"
                      value={form.studentId}
                      onChange={setField('studentId')}
                      error={errors.studentId}
                    />
                  </FormField>

                  <FormField label="Phone (optional)" htmlFor="su-phone" error={errors.phone}>
                    <Input
                      id="su-phone"
                      type="tel"
                      placeholder="+91 90000 00000"
                      value={form.phone}
                      onChange={setField('phone')}
                      error={errors.phone}
                    />
                  </FormField>

                  <FormField label="Department" htmlFor="su-dept" error={errors.department} required>
                    <Select
                      id="su-dept"
                      value={form.department}
                      onChange={setField('department')}
                      error={errors.department}
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField label="Year" htmlFor="su-year" error={errors.year} required>
                    <Select id="su-year" value={form.year} onChange={setField('year')} error={errors.year}>
                      <option value="">Select year</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField
                    label="Password"
                    htmlFor="su-pw"
                    error={errors.password}
                    required
                    hint="Minimum 6 characters"
                  >
                    <PasswordInput
                      id="su-pw"
                      placeholder="••••••••"
                      value={form.password}
                      onChange={setField('password')}
                      error={errors.password}
                      autoComplete="new-password"
                    />
                  </FormField>

                  <FormField label="Confirm password" htmlFor="su-pw2" error={errors.confirmPassword} required>
                    <PasswordInput
                      id="su-pw2"
                      placeholder="••••••••"
                      value={form.confirmPassword}
                      onChange={setField('confirmPassword')}
                      error={errors.confirmPassword}
                      autoComplete="new-password"
                    />
                  </FormField>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-violet-600" />
                  <span>
                    I agree to the <span className="font-bold text-violet-600 dark:text-violet-400">Terms of Service</span>{' '}
                    and <span className="font-bold text-violet-600 dark:text-violet-400">Campus Code of Conduct</span>,
                    and I confirm the details above are accurate.
                  </span>
                </label>

                <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
                  {loading ? <ButtonLoader label="Creating your account…" /> : <><UserPlus size={17} /> Create account</>}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-violet-600 hover:text-violet-700 dark:text-violet-400">
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Perks panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 shadow-soft dark:border-slate-800">
            <ImageWithFallback
              src={IMAGES.collaboration}
              alt="Students working together"
              className="h-56 w-full"
              imgClassName="h-full w-full object-cover"
              gradient="from-indigo-600 via-violet-600 to-blue-600"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/85" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h2 className="font-display text-xl font-extrabold text-white">
                Everything campus, one login.
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Built for students who want to do more than attend class.
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {PERKS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 animate-fade-in-up"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/25">
                  <Icon size={17} />
                </span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{text}</span>
                <CheckCircle2 size={17} className="ml-auto text-emerald-500" />
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
