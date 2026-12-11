import { useRef, useState } from 'react';
import {
  Camera,
  Save,
  KeyRound,
  UserRound,
  ShieldCheck,
  Crown,
  CalendarDays,
  Mail,
  Phone,
  IdCard,
  Building2,
  GraduationCap,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import FormField, { Input, Textarea, PasswordInput, Select } from '../components/common/FormField';
import { Badge, StatCard } from '../components/common/UI';
import ImageWithFallback from '../components/common/ImageWithFallback';
import { ButtonLoader } from '../components/common/Loader';
import { initials, formatDate } from '../utils/helpers';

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

/** Downscale an uploaded image to keep localStorage small. */
function resizeImage(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const { currentUser, updateUser, changePassword, loading } = useAuth();
  const { myClubs, myMemberships, memberCount, clubs } = useData();
  const toast = useToast();
  const fileRef = useRef(null);

  const [profile, setProfile] = useState({
    fullName: currentUser.fullName || '',
    phone: currentUser.phone || '',
    department: currentUser.department || '',
    year: currentUser.year || '',
    bio: currentUser.bio || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const setP = (name) => (e) => {
    setProfile((f) => ({ ...f, [name]: e.target.value }));
    setProfileErrors((er) => ({ ...er, [name]: '' }));
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file (JPG/PNG/WebP).', 'Invalid file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.', 'File too large');
      return;
    }
    try {
      const dataUrl = await resizeImage(file);
      updateUser(currentUser.id, { avatar: dataUrl });
      toast.success('Your profile photo has been updated.', 'Photo saved');
    } catch {
      toast.error('Could not process that image. Try another one.', 'Upload failed');
    }
    e.target.value = '';
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!profile.fullName.trim()) errors.fullName = 'Full name is required';
    if (profile.bio.length > 300) errors.bio = 'Bio must be 300 characters or fewer';
    setProfileErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingProfile(true);
    await new Promise((r) => setTimeout(r, 550));
    updateUser(currentUser.id, {
      fullName: profile.fullName.trim(),
      phone: profile.phone.trim(),
      department: profile.department,
      year: profile.year,
      bio: profile.bio.trim(),
    });
    setSavingProfile(false);
    toast.success('Your profile details were saved.', 'Profile updated');
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!pw.current) errors.current = 'Enter your current password';
    if (!pw.next || pw.next.length < 6) errors.next = 'New password must be at least 6 characters';
    if (pw.next !== pw.confirm) errors.confirm = 'Passwords do not match';
    if (pw.next && pw.next === pw.current) errors.next = 'New password must differ from the current one';
    setPwErrors(errors);
    if (Object.keys(errors).length) return;

    setSavingPw(true);
    const res = await changePassword(pw.current, pw.next);
    setSavingPw(false);
    if (!res.ok) {
      setPwErrors({ current: res.error });
      toast.error(res.error, 'Password not changed');
      return;
    }
    setPw({ current: '', next: '', confirm: '' });
    toast.success('Your password was updated securely.', 'Password changed');
  };

  const roleMeta =
    currentUser.role === 'admin'
      ? { label: 'Administrator', tone: 'rose', icon: ShieldCheck }
      : currentUser.role === 'head'
        ? { label: 'Club Head', tone: 'violet', icon: Crown }
        : { label: 'Student', tone: 'blue', icon: UserRound };
  const RoleIcon = roleMeta.icon;

  const eventsAttended = clubs.length
    ? myMemberships.filter((m) => m.status === 'active').length
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700">
        <div className="pointer-events-none absolute -left-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="container-x relative py-12">
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">Your profile</h1>
          <p className="mt-2 max-w-lg text-sm text-violet-100 sm:text-base">
            Keep your details fresh so club heads know exactly who they're approving.
          </p>
        </div>
      </section>

      <div className="container-x grid gap-8 py-8 lg:grid-cols-12">
        {/* ------- Left: identity card ------- */}
        <aside className="lg:col-span-4">
          <div className="card overflow-hidden animate-fade-in-up">
            <div className="h-24 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600" />
            <div className="-mt-12 px-6 pb-6">
              <div className="relative inline-block">
                <ImageWithFallback
                  src={currentUser.avatar}
                  alt={currentUser.fullName}
                  className="h-24 w-24 rounded-3xl border-4 border-white shadow-xl dark:border-slate-900"
                  imgClassName="h-full w-full rounded-3xl object-cover"
                  gradient="from-violet-600 to-blue-600"
                >
                  <span className="font-display text-2xl font-extrabold text-white">
                    {initials(currentUser.fullName)}
                  </span>
                </ImageWithFallback>
                <button
                  onClick={() => fileRef.current?.click()}
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1.5 -right-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg transition hover:scale-105"
                >
                  <Camera size={16} />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  className="hidden"
                  aria-label="Choose profile photo"
                />
              </div>

              <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                {currentUser.fullName}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{currentUser.email}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={roleMeta.tone}>
                  <RoleIcon size={11} /> {roleMeta.label}
                </Badge>
                <Badge tone="slate">{currentUser.studentId}</Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {currentUser.bio || 'No bio yet — tell the campus who you are!'}
              </p>

              <button
                onClick={() => fileRef.current?.click()}
                className="btn-secondary mt-4 w-full"
              >
                <ImageIcon size={15} /> Change photo
              </button>
            </div>

            <div className="grid grid-cols-3 border-t border-slate-100 text-center dark:border-slate-800">
              <InfoCell value={myClubs.length} label="Clubs" />
              <InfoCell value={eventsAttended} label="Roles" />
              <InfoCell value={myMemberships.length} label="Applied" />
            </div>
          </div>

          <div className="mt-5 grid gap-3">
            <StatCard
              icon={CalendarDays}
              label="Member since"
              value={formatDate(currentUser.joinedAt, { month: 'short', year: 'numeric' })}
              tone="green"
            />
            <StatCard
              icon={GraduationCap}
              label={`${currentUser.year || 'Student'} · ${currentUser.department || 'Dept.'}`}
              value={currentUser.fullName.split(' ')[0]}
              hint={currentUser.phone || 'No phone added'}
              tone="blue"
            />
          </div>
        </aside>

        {/* ------- Right: forms ------- */}
        <div className="space-y-8 lg:col-span-8">
          {/* Edit profile */}
          <section className="card p-6 sm:p-7 animate-fade-in-up">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
              <UserRound size={18} className="text-violet-500" /> Edit profile
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              These details appear on your applications and member lists.
            </p>

            <form onSubmit={saveProfile} className="mt-5 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Full name" htmlFor="pf-name" error={profileErrors.fullName} required className="sm:col-span-2">
                  <Input id="pf-name" value={profile.fullName} onChange={setP('fullName')} error={profileErrors.fullName} />
                </FormField>

                <FormField label="Email address" htmlFor="pf-email" hint="Contact admin to change your email">
                  <Input id="pf-email" value={currentUser.email} readOnly className="cursor-not-allowed opacity-70" />
                </FormField>

                <FormField label="Student ID" htmlFor="pf-sid" hint="Issued by the registrar">
                  <Input id="pf-sid" value={currentUser.studentId} readOnly className="cursor-not-allowed opacity-70" />
                </FormField>

                <FormField label="Department" htmlFor="pf-dept">
                  <Select id="pf-dept" value={profile.department} onChange={setP('department')}>
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Year" htmlFor="pf-year">
                  <Select id="pf-year" value={profile.year} onChange={setP('year')}>
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Phone" htmlFor="pf-phone" className="sm:col-span-2">
                  <div className="relative">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input id="pf-phone" type="tel" placeholder="+91 90000 00000" value={profile.phone} onChange={setP('phone')} className="pl-10" />
                  </div>
                </FormField>

                <FormField
                  label="Bio"
                  htmlFor="pf-bio"
                  error={profileErrors.bio}
                  className="sm:col-span-2"
                  hint={`${profile.bio.length}/300 characters`}
                >
                  <Textarea
                    id="pf-bio"
                    value={profile.bio}
                    onChange={setP('bio')}
                    maxLength={300}
                    placeholder="A line or two about your interests, skills or what you're looking for…"
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={savingProfile || loading} className="btn-primary">
                  {savingProfile ? <ButtonLoader label="Saving…" /> : <><Save size={16} /> Save changes</>}
                </button>
              </div>
            </form>
          </section>

          {/* Change password */}
          <section className="card p-6 sm:p-7 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
              <KeyRound size={18} className="text-blue-500" /> Change password
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Use at least 6 characters. Your demo data stays in this browser only.
            </p>

            <form onSubmit={savePassword} className="mt-5 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="Current password" htmlFor="pw-current" error={pwErrors.current} required>
                  <PasswordInput
                    id="pw-current"
                    autoComplete="current-password"
                    value={pw.current}
                    onChange={(e) => { setPw((f) => ({ ...f, current: e.target.value })); setPwErrors((er) => ({ ...er, current: '' })); }}
                    error={pwErrors.current}
                  />
                </FormField>
                <FormField label="New password" htmlFor="pw-next" error={pwErrors.next} required>
                  <PasswordInput
                    id="pw-next"
                    autoComplete="new-password"
                    value={pw.next}
                    onChange={(e) => { setPw((f) => ({ ...f, next: e.target.value })); setPwErrors((er) => ({ ...er, next: '' })); }}
                    error={pwErrors.next}
                  />
                </FormField>
                <FormField label="Confirm new password" htmlFor="pw-confirm" error={pwErrors.confirm} required>
                  <PasswordInput
                    id="pw-confirm"
                    autoComplete="new-password"
                    value={pw.confirm}
                    onChange={(e) => { setPw((f) => ({ ...f, confirm: e.target.value })); setPwErrors((er) => ({ ...er, confirm: '' })); }}
                    error={pwErrors.confirm}
                  />
                </FormField>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="hidden items-center gap-1.5 text-xs font-semibold text-emerald-600 sm:flex dark:text-emerald-400">
                  <CheckCircle2 size={14} /> Demo credentials are stored locally in your browser.
                </p>
                <button type="submit" disabled={savingPw || loading} className="btn-primary">
                  {savingPw ? <ButtonLoader label="Updating…" /> : <><KeyRound size={16} /> Update password</>}
                </button>
              </div>
            </form>
          </section>

          {/* Account meta */}
          <section className="grid gap-4 sm:grid-cols-2">
            <MetaRow icon={Mail} label="Email" value={currentUser.email} />
            <MetaRow icon={IdCard} label="Student ID" value={currentUser.studentId} />
            <MetaRow icon={Building2} label="Department" value={currentUser.department || '—'} />
            <MetaRow icon={GraduationCap} label="Year" value={currentUser.year || '—'} />
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoCell({ value, label }) {
  return (
    <div className="py-4">
      <p className="font-display text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}

function MetaRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">{value}</p>
      </div>
    </div>
  );
}
