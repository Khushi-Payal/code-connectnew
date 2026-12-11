import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { read, write, remove, ensure, STORAGE_KEYS } from '../services/storage';
import { seedUsers } from '../data/seed';
import { uid, validateEmail, validatePassword, validateRequired } from '../utils/helpers';

const AuthContext = createContext(null);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => ensure(STORAGE_KEYS.users, () => seedUsers));
  const [currentUserId, setCurrentUserId] = useState(() => read(STORAGE_KEYS.session, null));
  const [booting, setBooting] = useState(true);
  const [loading, setLoading] = useState(false);

  // Resolve the session once on boot.
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 350);
    return () => clearTimeout(t);
  }, []);

  // Persist users on change.
  useEffect(() => {
    write(STORAGE_KEYS.users, users);
  }, [users]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId],
  );

  const persistSession = useCallback((id) => {
    if (id) write(STORAGE_KEYS.session, id);
    else remove(STORAGE_KEYS.session);
    setCurrentUserId(id);
  }, []);

  /** Validate login form values. Returns {} when valid. */
  const validateLogin = useCallback((email, password) => {
    const errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    if (!password) errors.password = 'Password is required';
    return errors;
  }, []);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      try {
        await wait(650);
        const errors = validateLogin(email, password);
        if (Object.keys(errors).length) return { ok: false, errors };

        const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user) return { ok: false, errors: { email: 'No account found with this email' } };
        if (user.password !== password) return { ok: false, errors: { password: 'Incorrect password' } };
        if (user.status === 'blocked') {
          return { ok: false, errors: { email: 'This account has been blocked. Contact the admin.' } };
        }

        persistSession(user.id);
        return { ok: true, user };
      } finally {
        setLoading(false);
      }
    },
    [users, persistSession, validateLogin],
  );

  const signup = useCallback(
    async (payload) => {
      setLoading(true);
      try {
        await wait(750);
        const errors = {};
        const nameErr = validateRequired(payload.fullName, 'Full name');
        if (nameErr) errors.fullName = nameErr;
        const emailErr = validateEmail(payload.email);
        if (emailErr) errors.email = emailErr;
        const idErr = validateRequired(payload.studentId, 'Student ID');
        if (idErr) errors.studentId = idErr;
        const deptErr = validateRequired(payload.department, 'Department');
        if (deptErr) errors.department = deptErr;
        const yearErr = validateRequired(payload.year, 'Year');
        if (yearErr) errors.year = yearErr;
        const pwErr = validatePassword(payload.password);
        if (pwErr) errors.password = pwErr;
        else if (payload.password !== payload.confirmPassword) {
          errors.confirmPassword = 'Passwords do not match';
        }
        if (Object.keys(errors).length) return { ok: false, errors };

        const exists = users.find((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
        if (exists) return { ok: false, errors: { email: 'An account with this email already exists' } };

        const idTaken = users.find(
          (u) => u.studentId.toLowerCase() === payload.studentId.trim().toLowerCase(),
        );
        if (idTaken) return { ok: false, errors: { studentId: 'This Student ID is already registered' } };

        const user = {
          id: uid('u'),
          fullName: payload.fullName.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
          role: 'student',
          studentId: payload.studentId.trim(),
          department: payload.department.trim(),
          year: payload.year.trim(),
          phone: payload.phone?.trim() || '',
          bio: '',
          avatar: '',
          status: 'active',
          joinedAt: new Date().toISOString(),
        };
        setUsers((list) => [...list, user]);
        persistSession(user.id);
        return { ok: true, user };
      } finally {
        setLoading(false);
      }
    },
    [users, persistSession],
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  const updateUser = useCallback((id, patch) => {
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    return { ok: true };
  }, []);

  const deleteUser = useCallback((id) => {
    setUsers((list) => list.filter((u) => u.id !== id));
    if (read(STORAGE_KEYS.session, null) === id) persistSession(null);
  }, [persistSession]);

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      setLoading(true);
      try {
        await wait(500);
        if (!currentUser) return { ok: false, error: 'Not signed in' };
        if (currentUser.password !== currentPassword) {
          return { ok: false, error: 'Current password is incorrect' };
        }
        const pwErr = validatePassword(newPassword);
        if (pwErr) return { ok: false, error: pwErr };
        updateUser(currentUser.id, { password: newPassword });
        return { ok: true };
      } finally {
        setLoading(false);
      }
    },
    [currentUser, updateUser],
  );

  const value = useMemo(
    () => ({
      users,
      currentUser,
      currentUserId,
      booting,
      loading,
      login,
      signup,
      logout,
      updateUser,
      deleteUser,
      changePassword,
      isAdmin: currentUser?.role === 'admin',
      isHead: currentUser?.role === 'head' || currentUser?.role === 'admin',
      isAuthenticated: Boolean(currentUser),
    }),
    [users, currentUser, currentUserId, booting, loading, login, signup, logout, updateUser, deleteUser, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
