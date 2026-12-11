# Club Connect — Architecture

This document describes the internal design of the application: the data model, the service layer,
the React context tree and the routing map.

---

## 1. High-level diagram

```
┌──────────────────────────────────────────────────────────────┐
│ index.html  →  src/main.jsx                                  │
│                                                              │
│  <ThemeProvider>      theme: 'light' | 'dark' → <html class> │
│    <ToastProvider>    toast.success/error/warning/info       │
│      <BrowserRouter>  URL state                              │
│        <AuthProvider> users, session, login/signup/logout    │
│          <DataProvider> clubs, memberships, events,          │
│                         announcements, notifications,        │
│                         attendance  + all workflows          │
│            <App />      route table                          │
│      </AuthProvider>                                        │
│    </BrowserRouter>                                         │
│  </ToastProvider>                                            │
│ </ThemeProvider>                                             │
└──────────────────────────────────────────────────────────────┘
```

`AuthProvider` wraps `DataProvider` because workflows such as *publish announcement* and *create
event* need the current user (and the user list) to build notification audiences.

---

## 2. Persistence layer — `src/services/storage.js`

| Function | Purpose |
|---|---|
| `read(key, fallback)` | Parse `clubconnect_v1:<key>` from localStorage |
| `write(key, value)` | Serialize to localStorage (quota errors are swallowed) |
| `ensure(key, seedFactory)` | Lazy-seed a collection on first run |
| `remove(key)` / `resetAll()` | Delete one key / wipe the demo database |

Every collection is a JSON array persisted on each state change via `useEffect` in `DataProvider`
(or `AuthProvider` for `users`).

**To plug in Supabase/Firebase:** reimplement `read`/`write` as async calls (or map each context
action to a table mutation). No page or component touches localStorage directly.

---

## 3. Data model

### users — `AuthContext`
```js
{
  id, fullName, email, password,          // demo only: plain text!
  role: 'student' | 'head' | 'admin',
  studentId, department, year, phone, bio,
  avatar,                                 // URL or data-URL (uploaded photos)
  status: 'active' | 'blocked',
  joinedAt, clubId?                       // clubId set for seeded heads
}
```
Session = `{ session: userId }`.

### clubs — `DataContext`
```js
{
  id, name, category, tagline, description, longDescription,
  image, cover, colorFrom, colorTo,       // brand gradient fallbacks
  headId, head: { name, role, email, avatar },
  memberCount,                            // historical base count
  founded, location, email, featured, tags[],
  activities[], positions[{ title, slots, filled }],
  stats: { eventsHosted, awards }
}
```
Displayed member count = `club.memberCount + active membership rows` (`memberCount(club)` helper).

### memberships (applications)
```js
{ id, clubId, userId, role: 'member'|'volunteer'|'coordinator'|'head',
  status: 'pending'|'active'|'rejected',
  appliedAt, joinedAt, message }
```

### events
```js
{ id, clubId, title, description, date (YYYY-MM-DD), time (HH:mm),
  venue, banner, capacity, fee,
  registeredUserIds[], createdBy, createdAt }
```

### announcements
```js
{ id, clubId | 'all', title, body,
  type: 'general'|'meeting'|'update'|'urgent',
  author, createdAt, pinned }
```

### notifications
```js
{ id, userId, title, message, type, read, createdAt }
```

### attendance
```js
{ id, eventId, date, records: [{ userId, status: 'present'|'absent' }] }
```

---

## 4. Context APIs

### `useAuth()`
`users, currentUser, booting, loading, login, signup, logout, updateUser, deleteUser, changePassword, isAdmin, isHead, isAuthenticated`

### `useData()`
**Collections:** `clubs, memberships, events, announcements, notifications, attendance, users`

**Derived:** `upcomingEvents, pastEvents, myMemberships, myClubs, myPendingApplications,
myNotifications, unreadCount, myManagedClubs, pendingForHead`

**Actions:**

| Area | Actions |
|---|---|
| Clubs | `getClub, createClub, updateClub, deleteClub, clubMemberRows, clubPendingRows, memberCount` |
| Applications | `applyToClub, withdrawApplication, reviewApplication, assignRole, removeMember, addMember` |
| Events | `createEvent, deleteEvent, toggleRegistration` |
| Announcements | `publishAnnouncement, deleteAnnouncement, togglePinAnnouncement` |
| Attendance | `markAttendance, getAttendance` |
| Notifications | `markNotificationRead, markAllNotificationsRead, clearNotifications` |

Workflows emit notifications automatically (e.g. apply → notify head + student; approve → notify
student; create event → notify active club members).

### `useTheme()`
`theme, toggleTheme, setTheme` — persisted, applies `.dark` on `<html>`.

### `useToast()`
`toast.success|error|warning|info(message, title?)`

---

## 5. Routing map

| Route | Guard | Page |
|---|---|---|
| `/` | — | Home |
| `/login`, `/signup` | `GuestOnly` (redirects authed users) | Login / Signup |
| `/clubs` | — | ExploreClubs (`?category=` deep links) |
| `/clubs/:clubId` | — | ClubDetails |
| `/events` | — | Events (`?highlight=` deep links) |
| `/announcements` | — | Announcements |
| `/about`, `/contact` | — | About / Contact |
| `/dashboard` | `student, head, admin` | StudentDashboard |
| `/my-clubs` | `student, head, admin` | MyClubs |
| `/profile` | `student, head, admin` | Profile |
| `/head` | `head, admin` | ClubHeadDashboard |
| `/admin` | `admin` | AdminDashboard |
| `*` | — | NotFound |

`ProtectedRoute` redirects unauthenticated users to `/login` (remembering `from`) and renders a
styled **Access denied** screen for role mismatches.

---

## 6. Component inventory

```
components/
├── layout/
│   ├── Navbar.jsx        glass on scroll, mobile menu, theme toggle,
│   │                     notification bell, role-aware user menu
│   ├── Footer.jsx        4 columns, newsletter (persisted), socials
│   └── Layout.jsx        shell + scroll-to-top on navigation
└── common/
    ├── ProtectedRoute.jsx
    ├── Modal.jsx (+ ConfirmDialog)
    ├── Loader.jsx        BootSplash, Spinner, ButtonLoader, PageLoader, Skeletons
    ├── UI.jsx            EmptyState, SectionHeading, Badge, StatCard
    ├── FormField.jsx     Input, Textarea, Select, PasswordInput (show/hide)
    ├── ImageWithFallback.jsx   Unsplash → themed gradient fallback
    ├── ClubCard.jsx      ClubRow, CATEGORY_META
    ├── EventCard.jsx     date chip, capacity, register/cancel
    └── AnnouncementCard.jsx    types, pin, delete
```

---

## 7. Validation rules

| Field | Rule |
|---|---|
| Email | required, regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| Password | required, min 6 chars, confirm must match |
| Full name / Student ID / Department / Year | required on signup |
| Event date | cannot be in the past |
| Contact message | min 15 characters |
| Profile bio | max 300 characters |
| Uploads | image only, ≤ 5 MB, auto-resized to 320 px JPEG |

All validation is inline (field-level errors + toast summary).

---

## 8. Testing

`scripts/smoke.mjs` boots the **production bundle** inside jsdom:

1. Seeds `localStorage` with a session for the requested role,
2. Installs browser globals (`IntersectionObserver`, `matchMedia`, `MutationObserver`, …),
3. Dynamically imports the bundle,
4. Pushes each route through the History API and asserts rendered text,
5. Simulates native form events for login, signup and the club-application modal,
6. Fails on any captured `console.error`.

```bash
npm run test:smoke     # guest, student, head, admin, login, signup, apply
```
