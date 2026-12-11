# Club Connect – Club & Society Management

![Banner](docs/assets/banner.png)

**A complete, production-ready React.js platform for managing university clubs, societies, events and student life — with a premium purple · blue · white design system, light/dark mode and full role-based functionality.**

---

## 📖 Overview

Club Connect replaces scattered spreadsheets, WhatsApp groups and paper forms with one beautiful,
role-based platform:

- **Students** discover clubs, apply for membership, register for events, follow announcements and
  track everything from a personal dashboard.
- **Club heads** review applications, assign roles, create events, publish announcements and mark
  attendance from a dedicated console.
- **Admins** manage students, clubs, club heads, events and platform-wide statistics.

Every button works, every form validates, every link goes somewhere real.

---

## ✨ Features

### Pages (14)

| # | Page | Route | What it does |
|---|------|-------|--------------|
| 1 | Home | `/` | Hero, image collage, popular clubs, upcoming events, animated statistics, how-it-works, testimonials, CTA, footer |
| 2 | Login | `/login` | Email + password, show/hide toggle, forgot-password modal, validation, one-tap demo logins |
| 3 | Sign Up | `/signup` | Full name, email, student ID, department, year, phone, password + confirm, validation |
| 4 | Explore Clubs | `/clubs` | 12 clubs, live search, category chips, sorting, skeletons, empty states |
| 5 | Club Details | `/clubs/:id` | Cover, about, activities, open positions, members, events, club head card, **Apply Now** modal |
| 6 | Student Dashboard | `/dashboard` | Greeting, profile summary, joined clubs, pending applications, events, announcements, notifications |
| 7 | My Clubs | `/my-clubs` | All joined clubs with roles, pending applications, recommendations, leave-club |
| 8 | Events | `/events` | Upcoming / past / my-registrations filters, banners, date-time-venue, register & cancel |
| 9 | Announcements | `/announcements` | Type + club filters, search, pinned posts, pin/delete for club heads |
| 10 | About Us | `/about` | Mission, vision, values, benefits, project details, journey timeline, team |
| 11 | Contact Us | `/contact` | Validated contact form (persisted), email/phone/address, FAQ, socials |
| 12 | Profile | `/profile` | Edit details, **photo upload** (canvas-resized), change password, account meta |
| 13 | Club Head Dashboard | `/head` | Applications approve/reject, member roles, event creation, announcements, **attendance** |
| 14 | Admin Dashboard | `/admin` | Platform stats, charts, student management, clubs CRUD, club-head assignment, events |

Plus: responsive navigation, footer newsletter, 404 page, protected routes and role-based access
denial screens.

### Functional

- ✅ Working login / signup with validation and localStorage persistence
- ✅ Role-based authentication — `student`, `head`, `admin`
- ✅ Protected routes with redirects & access-denied handling
- ✅ Club search, category filters, sorting
- ✅ Membership applications → approval / rejection → notifications
- ✅ Role assignment (member / volunteer / coordinator) and member removal
- ✅ Event creation, registration with capacity control, deletion
- ✅ Announcement publishing with types, pinning and deletion
- ✅ Attendance marking per event (present / absent, mark-all, saved records)
- ✅ Profile editing + photo upload + password change
- ✅ In-app notifications (bell dropdown, unread counts, mark-all-read)
- ✅ Toast notifications, loading spinners, skeleton screens, boot splash
- ✅ Light & dark mode (persisted, follows system preference)
- ✅ Full mobile responsiveness

### Design

- Purple / blue / white gradient theme (`violet-600 → indigo-600 → blue-600`)
- Sora + Plus Jakarta Sans typography
- Glassmorphism navbar, gradient cards, soft shadows, rounded corners
- Fade-in-up / float / marquee / scale-in animations
- Unsplash photography per club & page with graceful gradient fallbacks

---

## 🔑 Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Student | `student@clubconnect.edu` | `student123` |
| Club Head | `head@clubconnect.edu` | `head123` |
| Club Head (Robotics) | `head.robotics@clubconnect.edu` | `head123` |
| Club Head (Music) | `head.music@clubconnect.edu` | `head123` |
| Admin | `admin@clubconnect.edu` | `admin123` |

> The login page has **one-tap demo buttons** that fill these credentials for you.
> A blocked demo account exists too: `vikram.chauhan@clubconnect.edu` / `student123`.

---

## 🛠 Tech stack

| Layer | Technology |
|-------|-----------|
| UI | React 18 (function components + hooks) |
| Routing | React Router DOM v6 (protected & role-based routes) |
| Styling | Tailwind CSS v3 (custom design tokens, dark mode `class`) |
| Icons | Lucide React |
| Build | Vite 6 |
| Backend | **localStorage service layer** (drop-in ready for Supabase / Firebase) |
| Testing | jsdom headless smoke tests (7 scenarios) |

---

## 🚀 Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Production build + preview
npm run build
npm run preview        # http://localhost:4173
```

### Run the test suite

```bash
npm run test:smoke
```

This builds the app and boots it headlessly in jsdom, exercising **guest / student / head / admin**
route access, the login form, the signup form and the club application flow — asserting real DOM
output and zero console errors for each.

---

## 📁 Project structure

```
club-connect-club-management/
├── index.html                  # HTML shell, Google Fonts, SVG favicon
├── vite.config.js              # Vite + React plugin (host/port/allowedHosts)
├── tailwind.config.js          # Design tokens, keyframes, dark mode
├── postcss.config.js
├── scripts/
│   └── smoke.mjs               # Headless route & flow tests (jsdom)
├── docs/
│   ├── assets/banner.png
│   ├── ARCHITECTURE.md         # Data model, services API, routing map
│   └── USER_GUIDE.md           # Walkthrough for each role
└── src/
    ├── main.jsx                # Provider tree (Theme → Toast → Router → Auth → Data)
    ├── App.jsx                 # Route table + guest/protected wrappers
    ├── index.css               # Tailwind layers, component classes, animations
    ├── components/
    │   ├── layout/             # Navbar, Footer, Layout (app shell)
    │   └── common/             # Modal, Loader, UI (EmptyState/Badge/StatCard),
    │                           # FormField, ImageWithFallback, ClubCard,
    │                           # EventCard, AnnouncementCard, ProtectedRoute
    ├── pages/                  # 14 feature pages + NotFound
    ├── context/
    │   ├── ThemeContext.jsx    # light/dark persistence
    │   ├── ToastContext.jsx    # toast API + viewport
    │   ├── AuthContext.jsx     # users, session, login/signup/password
    │   └── DataContext.jsx     # clubs, memberships, events, announcements,
    │                           # notifications, attendance + all workflows
    ├── services/
    │   └── storage.js          # namespaced localStorage CRUD (swap point for Supabase)
    ├── data/
    │   └── seed.js             # demo users, clubs, events, announcements, images
    └── utils/
        └── helpers.js          # dates, validation, formatting, gradients
```

---

## 🔌 Swapping in a real backend

All persistence flows through `src/services/storage.js`:

```js
read(key, fallback)   // JSON from localStorage
write(key, value)     // JSON to localStorage
ensure(key, seed)     // lazy seed on first run
```

Each collection lives under the `clubconnect_v1:` namespace (`users`, `session`, `clubs`,
`memberships`, `events`, `announcements`, `notifications`, `attendance`). To move to **Supabase** or
**Firebase**, replace these helpers with async API calls — the contexts and every page keep working
unchanged because they only ever talk to the context actions.

> ⚠️ **Demo note:** passwords are stored in plain text in localStorage because this is a front-end
> demo. A real deployment must hash passwords server-side (Supabase Auth / Firebase Auth).

---

## 🧭 Roles & permissions

| Capability | Student | Club Head | Admin |
|---|:-:|:-:|:-:|
| Browse clubs / events / announcements | ✅ | ✅ | ✅ |
| Apply for membership | ✅ | ✅ | ✅ |
| Register for events | ✅ | ✅ | ✅ |
| Approve / reject applications | — | ✅ (own clubs) | ✅ |
| Assign member roles | — | ✅ | ✅ |
| Create events & announcements | — | ✅ | ✅ |
| Mark attendance | — | ✅ | ✅ |
| Manage students / block accounts | — | — | ✅ |
| Create / delete clubs, assign heads | — | — | ✅ |
| Platform statistics | — | — | ✅ |

---

## 📚 Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — data model, context API, routing map
- [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) — how each role uses the platform

---

## 🗺️ Roadmap

- [ ] Supabase Auth + Postgres backend (drop-in behind `storage.js`)
- [ ] Real email notifications for applications & events
- [ ] QR-code attendance check-in
- [ ] Club galleries & member spotlights
- [ ] Calendar export (.ics) for events

---

## 📄 License

MIT — free to use for your campus, club or portfolio.

**Built with ♥ for campus life.**
