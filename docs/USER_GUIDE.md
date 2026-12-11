# Club Connect — User Guide

A role-by-role walkthrough of everything you can do on the platform.

---

## 🔐 Logging in

1. Open the app and press **Log in** (top right), or use the **one-tap demo buttons** on the login
   card.
2. Enter your email and password — the eye icon toggles password visibility.
3. Forgot password? Press **Forgot password?**, enter your email and we'll "send" a reset link
   (demo toast).

| You are… | Credentials | You land on |
|---|---|---|
| Student | `student@clubconnect.edu` / `student123` | Student Dashboard |
| Club head | `head@clubconnect.edu` / `head123` | Club Head Console |
| Admin | `admin@clubconnect.edu` / `admin123` | Admin Dashboard |

New here? **Sign up** with your full name, email, student ID, department and year — you start as a
student and land straight in your dashboard.

---

## 🎓 As a Student

### Explore & apply
1. **Explore Clubs** → search by name/tag or click a category chip (Coding, Robotics, Sports…).
2. Open a club → read about, activities, open positions and members.
3. Press **Apply Now**, write a short note and submit.
4. Track it under **Dashboard → Pending applications** or **My Clubs**.
5. When the club head approves you get a notification and the club appears under **My Clubs**.

### Events
- **Events** page → filter *Upcoming*, *My registrations* or *Past*.
- Press **Register** to claim a slot (capacity-aware), press again to release it.
- Registered events surface on your dashboard.

### Announcements
- Filter by type (Meetings / Updates / Urgent / General) or by club; search by keyword.
- Pinned posts float to the top.

### Notifications
- Bell icon (navbar) shows unread count; click a notification to mark it read, or **Mark all read**.
- The same list lives on your dashboard.

### Profile
- **Profile** → edit name, phone, department, year and bio.
- Camera icon on the avatar uploads a photo (auto-resized before saving).
- **Change password** requires your current password.

---

## 👑 As a Club Head

Your console is at **`/head`** (navbar → Dashboard → Club Head Panel).

| Tab | What you can do |
|---|---|
| **Overview** | Member count, pending applications, recent activity, quick actions |
| **Applications** | **Approve** or **Reject** each applicant with their note visible |
| **Members** | Search the roster, change roles (member → volunteer → coordinator), remove members |
| **Events** | Create events (title, date, time, venue, capacity, fee, banner), delete past ones |
| **Announcements** | Publish (general/meeting/update/urgent), pin to top, delete |
| **Attendance** | Pick an event → mark each member present/absent (or mark-all) → **Save attendance** |

Heads who manage multiple clubs get a **club switcher** above the tabs.

Every action notifies the right people automatically — approvals ping the student, new events ping
all active members.

---

## 🛡️ As an Admin

Your console is at **`/admin`**.

| Tab | What you can do |
|---|---|
| **Overview** | Platform statistics, club-category chart, acceptance rate, recent signups |
| **Students** | Search, **block/unblock** accounts, promote to club head, delete accounts |
| **Clubs** | Create clubs, feature/unfeature them on Home, delete them (cascade) |
| **Club heads** | See who heads what, view their panel, demote heads, remove them |
| **Events** | Inspect every event across campus, see registration counts, delete |

### Promoting a student to club head
Students tab → **Make head** → pick an unassigned club → they instantly receive the Club Head
console, a `head` membership and the club's head card updates.

---

## 🌗 Light & dark mode

Press the sun/moon icon in the navbar. The choice is saved and restored on your next visit
(defaults to your OS setting).

---

## 📱 Mobile experience

- Navbar collapses into a slide-down menu under 1024 px.
- Dashboards stack into single columns; tables scroll horizontally.
- Modals become bottom sheets on small screens.
- All touch targets are ≥ 40 px.

---

## 🗄️ Where my data lives?

Everything (accounts, applications, events, notifications, uploaded photos) is stored in your
browser's **localStorage** under the `clubconnect_v1:` namespace — no server, no tracking.

- Clearing site data resets the demo to its seeded state.
- Want a fresh start? Run `resetAll()` from `src/services/storage.js` in the console, or clear
  site data for this origin.

---

## ❓ Troubleshooting

| Symptom | Fix |
|---|---|
| "This account has been blocked" | Use another demo account — `vikram.chauhan@…` is intentionally blocked |
| "No account found with this email" | Sign up first, or use the demo buttons |
| Club images don't load | The app falls back to brand gradients — check your network for Unsplash |
| Nothing saved after clearing the browser | Expected: localStorage is per-browser |
| Forgot demo passwords | See the table at the top of this guide |
