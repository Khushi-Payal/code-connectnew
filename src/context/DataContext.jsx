import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { ensure, write, STORAGE_KEYS } from '../services/storage';
import {
  seedClubs,
  seedMemberships,
  seedEvents,
  seedAnnouncements,
  seedNotifications,
  seedAttendance,
} from '../data/seed';
import { uid, isUpcoming } from '../utils/helpers';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

/** Create a notification for a user (or several). */
function notify(setters, userIds, { title, message, type = 'info' }) {
  const ids = Array.isArray(userIds) ? userIds : [userIds];
  const fresh = ids
    .filter(Boolean)
    .map((userId) => ({
      id: uid('ntf'),
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
    }));
  if (!fresh.length) return;
  setters.setNotifications((list) => [...fresh, ...list]);
}

export function DataProvider({ children }) {
  const { currentUser, users } = useAuth();

  const [clubs, setClubs] = useState(() => ensure(STORAGE_KEYS.clubs, () => seedClubs));
  const [memberships, setMemberships] = useState(() => ensure(STORAGE_KEYS.memberships, () => seedMemberships));
  const [events, setEvents] = useState(() => ensure(STORAGE_KEYS.events, () => seedEvents));
  const [announcements, setAnnouncements] = useState(() => ensure(STORAGE_KEYS.announcements, () => seedAnnouncements));
  const [notifications, setNotifications] = useState(() => ensure(STORAGE_KEYS.notifications, () => seedNotifications));
  const [attendance, setAttendance] = useState(() => ensure(STORAGE_KEYS.attendance, () => seedAttendance));

  // Persist every collection whenever it changes.
  useEffect(() => write(STORAGE_KEYS.clubs, clubs), [clubs]);
  useEffect(() => write(STORAGE_KEYS.memberships, memberships), [memberships]);
  useEffect(() => write(STORAGE_KEYS.events, events), [events]);
  useEffect(() => write(STORAGE_KEYS.announcements, announcements), [announcements]);
  useEffect(() => write(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => write(STORAGE_KEYS.attendance, attendance), [attendance]);

  const setters = useMemo(
    () => ({ setClubs, setMemberships, setEvents, setAnnouncements, setNotifications, setAttendance }),
    [],
  );

  // ------------------------------- Derived -------------------------------
  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => isUpcoming(`${e.date}T${e.time || '00:00'}`))
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)),
    [events],
  );
  const pastEvents = useMemo(
    () =>
      events
        .filter((e) => !isUpcoming(`${e.date}T${e.time || '00:00'}`))
        .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)),
    [events],
  );

  const myMemberships = useMemo(
    () => memberships.filter((m) => m.userId === currentUser?.id),
    [memberships, currentUser],
  );
  const myClubs = useMemo(
    () => clubs.filter((c) => myMemberships.some((m) => m.clubId === c.id && m.status === 'active')),
    [clubs, myMemberships],
  );
  const myPendingApplications = useMemo(
    () => myMemberships.filter((m) => m.status === 'pending'),
    [myMemberships],
  );
  const myNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.userId === currentUser?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [notifications, currentUser],
  );
  const unreadCount = useMemo(() => myNotifications.filter((n) => !n.read).length, [myNotifications]);

  // Clubs the current head manages (admin sees all).
  const myManagedClubs = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return clubs;
    return clubs.filter((c) => c.headId === currentUser.id);
  }, [clubs, currentUser]);

  const pendingForHead = useMemo(() => {
    const ids = new Set(myManagedClubs.map((c) => c.id));
    return memberships
      .filter((m) => m.status === 'pending' && ids.has(m.clubId))
      .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  }, [memberships, myManagedClubs]);

  // ------------------------------- Clubs --------------------------------
  const getClub = useCallback((idOrSlug) => clubs.find((c) => c.id === idOrSlug || c.slug === idOrSlug), [clubs]);

  const createClub = useCallback(
    (data) => {
      const club = {
        id: uid('club'),
        name: data.name,
        category: data.category || 'other',
        tagline: data.tagline || '',
        description: data.description || '',
        longDescription: data.longDescription || data.description || '',
        image: data.image || '',
        cover: data.cover || data.image || '',
        colorFrom: data.colorFrom || '#6d3df0',
        colorTo: data.colorTo || '#3b82f6',
        headId: data.headId || currentUser?.id || null,
        head: data.head || {
          name: currentUser?.fullName || 'TBD',
          role: 'President',
          email: currentUser?.email || '',
          avatar: currentUser?.avatar || '',
        },
        memberCount: 0,
        founded: String(new Date().getFullYear()),
        location: data.location || 'Campus',
        email: data.email || currentUser?.email || '',
        featured: Boolean(data.featured),
        tags: data.tags || [],
        activities: data.activities || [],
        positions: data.positions || [],
        stats: { eventsHosted: 0, awards: 0 },
      };
      setClubs((list) => [...list, club]);
      return club;
    },
    [currentUser],
  );

  const updateClub = useCallback((id, patch) => {
    setClubs((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteClub = useCallback((id) => {
    setClubs((list) => list.filter((c) => c.id !== id));
    setMemberships((list) => list.filter((m) => m.clubId !== id));
    setEvents((list) => list.filter((e) => e.clubId !== id));
    setAnnouncements((list) => list.filter((a) => a.clubId !== id));
  }, []);

  const clubMemberRows = useCallback(
    (clubId) => memberships.filter((m) => m.clubId === clubId && m.status === 'active'),
    [memberships],
  );
  const clubPendingRows = useCallback(
    (clubId) => memberships.filter((m) => m.clubId === clubId && m.status === 'pending'),
    [memberships],
  );
  const memberCount = useCallback(
    (club) => (club?.memberCount || 0) + clubMemberRows(club.id).length,
    [clubMemberRows],
  );

  // ---------------------------- Applications ----------------------------
  const applyToClub = useCallback(
    (clubId, message = '') => {
      if (!currentUser) return { ok: false, error: 'Please log in first' };
      const existing = memberships.find((m) => m.clubId === clubId && m.userId === currentUser.id);
      if (existing?.status === 'active') return { ok: false, error: 'You are already a member' };
      if (existing?.status === 'pending') return { ok: false, error: 'You already have a pending application' };

      if (existing) {
        setMemberships((list) =>
          list.map((m) =>
            m.id === existing.id ? { ...m, status: 'pending', message, appliedAt: new Date().toISOString() } : m,
          ),
        );
      } else {
        setMemberships((list) => [
          ...list,
          {
            id: uid('mem'),
            clubId,
            userId: currentUser.id,
            role: 'member',
            status: 'pending',
            appliedAt: new Date().toISOString(),
            joinedAt: null,
            message,
          },
        ]);
      }

      const club = getClub(clubId);
      const headId = club?.headId;
      notify(setters, headId, {
        title: 'New application received',
        message: `${currentUser.fullName} applied to ${club?.name || 'your club'}.`,
        type: 'application',
      });
      notify(setters, currentUser.id, {
        title: 'Application submitted',
        message: `Your application for ${club?.name || 'the club'} is awaiting approval.`,
        type: 'application',
      });
      return { ok: true };
    },
    [currentUser, memberships, getClub, setters],
  );

  const withdrawApplication = useCallback(
    (membershipId) => {
      setMemberships((list) => list.filter((m) => m.id !== membershipId));
    },
    [],
  );

  const reviewApplication = useCallback(
    (membershipId, decision) => {
      const row = memberships.find((m) => m.id === membershipId);
      if (!row) return { ok: false };
      const club = getClub(row.clubId);
      const student = users.find((u) => u.id === row.userId);

      setMemberships((list) =>
        list.map((m) =>
          m.id === membershipId
            ? {
                ...m,
                status: decision === 'approved' ? 'active' : 'rejected',
                role: decision === 'approved' ? m.role || 'member' : m.role,
                joinedAt: decision === 'approved' ? new Date().toISOString() : null,
              }
            : m,
        ),
      );

      notify(setters, row.userId, {
        title: decision === 'approved' ? 'Application approved 🎉' : 'Application update',
        message:
          decision === 'approved'
            ? `Welcome to ${club?.name || 'the club'}! Check My Clubs to get started.`
            : `Your application for ${club?.name || 'the club'} was not approved this time.`,
        type: 'membership',
      });
      if (decision === 'approved' && student) {
        notify(setters, currentUser?.id, {
          title: 'Member approved',
          message: `${student.fullName} joined ${club?.name || 'the club'}.`,
          type: 'membership',
        });
      }
      return { ok: true };
    },
    [memberships, users, getClub, setters, currentUser],
  );

  const assignRole = useCallback((membershipId, role) => {
    setMemberships((list) => list.map((m) => (m.id === membershipId ? { ...m, role } : m)));
  }, []);

  const removeMember = useCallback((membershipId) => {
    setMemberships((list) => list.filter((m) => m.id !== membershipId));
  }, []);

  /** Directly activate a membership (used by admins when assigning club heads). */
  const addMember = useCallback(
    (clubId, userId, role = 'member') => {
      const existing = memberships.find((m) => m.clubId === clubId && m.userId === userId);
      if (existing) {
        setMemberships((list) =>
          list.map((m) =>
            m.id === existing.id
              ? { ...m, status: 'active', role, joinedAt: new Date().toISOString() }
              : m,
          ),
        );
      } else {
        setMemberships((list) => [
          ...list,
          {
            id: uid('mem'),
            clubId,
            userId,
            role,
            status: 'active',
            appliedAt: new Date().toISOString(),
            joinedAt: new Date().toISOString(),
            message: '',
          },
        ]);
      }
      return { ok: true };
    },
    [memberships],
  );

  // ------------------------------- Events -------------------------------
  const createEvent = useCallback(
    (data) => {
      const event = {
        id: uid('evt'),
        clubId: data.clubId,
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        venue: data.venue,
        banner: data.banner || '',
        capacity: Number(data.capacity) || 50,
        fee: Number(data.fee) || 0,
        registeredUserIds: [],
        createdBy: currentUser?.id || null,
        createdAt: new Date().toISOString(),
      };
      setEvents((list) => [...list, event]);
      setClubs((list) =>
        list.map((c) =>
          c.id === data.clubId ? { ...c, stats: { ...c.stats, eventsHosted: (c.stats?.eventsHosted || 0) + 1 } } : c,
        ),
      );

      const club = getClub(data.clubId);
      const audience = memberships
        .filter((m) => m.clubId === data.clubId && m.status === 'active' && m.userId !== currentUser?.id)
        .map((m) => m.userId);
      notify(setters, audience, {
        title: 'New event announced',
        message: `${club?.name || 'Your club'} · ${event.title} on ${event.date}.`,
        type: 'event',
      });
      return event;
    },
    [currentUser, memberships, getClub, setters],
  );

  const deleteEvent = useCallback((id) => {
    setEvents((list) => list.filter((e) => e.id !== id));
  }, []);

  const toggleRegistration = useCallback(
    (eventId) => {
      if (!currentUser) return { ok: false, error: 'Please log in first' };
      const event = events.find((e) => e.id === eventId);
      if (!event) return { ok: false };
      const registered = event.registeredUserIds.includes(currentUser.id);

      setEvents((list) =>
        list.map((e) =>
          e.id === eventId
            ? {
                ...e,
                registeredUserIds: registered
                  ? e.registeredUserIds.filter((u) => u !== currentUser.id)
                  : [...e.registeredUserIds, currentUser.id],
              }
            : e,
        ),
      );

      if (!registered) {
        notify(setters, event.createdBy, {
          title: 'New event registration',
          message: `${currentUser.fullName} registered for ${event.title}.`,
          type: 'event',
        });
      }
      return { ok: true, registered: !registered };
    },
    [currentUser, events, setters],
  );

  // ---------------------------- Announcements ---------------------------
  const publishAnnouncement = useCallback(
    (data) => {
      const ann = {
        id: uid('ann'),
        clubId: data.clubId,
        title: data.title,
        body: data.body,
        type: data.type || 'general',
        author: currentUser?.fullName || 'Club Connect',
        createdAt: new Date().toISOString(),
        pinned: Boolean(data.pinned),
      };
      setAnnouncements((list) => [ann, ...list]);

      const audience =
        data.clubId === 'all'
          ? users.filter((u) => u.id !== currentUser?.id).map((u) => u.id)
          : memberships
              .filter((m) => m.clubId === data.clubId && m.status === 'active' && m.userId !== currentUser?.id)
              .map((m) => m.userId);
      const club = getClub(data.clubId);
      notify(setters, audience, {
        title: 'New announcement',
        message: `${club?.name || 'Campus'} · ${ann.title}`,
        type: 'announcement',
      });
      return ann;
    },
    [currentUser, users, memberships, getClub, setters],
  );

  const deleteAnnouncement = useCallback((id) => {
    setAnnouncements((list) => list.filter((a) => a.id !== id));
  }, []);

  const togglePinAnnouncement = useCallback((id) => {
    setAnnouncements((list) => list.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)));
  }, []);

  // ----------------------------- Attendance -----------------------------
  const markAttendance = useCallback((eventId, records) => {
    setAttendance((list) => {
      const existing = list.find((a) => a.eventId === eventId);
      if (existing) {
        return list.map((a) => (a.eventId === eventId ? { ...a, records } : a));
      }
      return [...list, { id: uid('att'), eventId, date: new Date().toISOString().slice(0, 10), records }];
    });
  }, []);

  const getAttendance = useCallback(
    (eventId) => attendance.find((a) => a.eventId === eventId) || null,
    [attendance],
  );

  // --------------------------- Notifications ----------------------------
  const markNotificationRead = useCallback((id) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((list) =>
      list.map((n) => (n.userId === currentUser?.id ? { ...n, read: true } : n)),
    );
  }, [currentUser]);

  const clearNotifications = useCallback(() => {
    setNotifications((list) => list.filter((n) => n.userId !== currentUser?.id));
  }, [currentUser]);

  const value = useMemo(
    () => ({
      // collections
      clubs,
      memberships,
      events,
      announcements,
      notifications,
      attendance,
      users,
      // derived
      upcomingEvents,
      pastEvents,
      myMemberships,
      myClubs,
      myPendingApplications,
      myNotifications,
      unreadCount,
      myManagedClubs,
      pendingForHead,
      // clubs
      getClub,
      createClub,
      updateClub,
      deleteClub,
      clubMemberRows,
      clubPendingRows,
      memberCount,
      // applications
      applyToClub,
      withdrawApplication,
      reviewApplication,
      assignRole,
      removeMember,
      addMember,
      // events
      createEvent,
      deleteEvent,
      toggleRegistration,
      // announcements
      publishAnnouncement,
      deleteAnnouncement,
      togglePinAnnouncement,
      // attendance
      markAttendance,
      getAttendance,
      // notifications
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications,
    }),
    [
      clubs, memberships, events, announcements, notifications, attendance, users,
      upcomingEvents, pastEvents, myMemberships, myClubs, myPendingApplications,
      myNotifications, unreadCount, myManagedClubs, pendingForHead,
      getClub, createClub, updateClub, deleteClub, clubMemberRows, clubPendingRows, memberCount,
      applyToClub, withdrawApplication, reviewApplication, assignRole, removeMember, addMember,
      createEvent, deleteEvent, toggleRegistration,
      publishAnnouncement, deleteAnnouncement, togglePinAnnouncement,
      markAttendance, getAttendance,
      markNotificationRead, markAllNotificationsRead, clearNotifications,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
