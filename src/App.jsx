import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { BootSplash } from './components/common/Loader';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ExploreClubs from './pages/ExploreClubs';
import ClubDetails from './pages/ClubDetails';
import StudentDashboard from './pages/StudentDashboard';
import MyClubs from './pages/MyClubs';
import Events from './pages/Events';
import Announcements from './pages/Announcements';
import About from './pages/About';
import Contact from './pages/Contact';
import Profile from './pages/Profile';
import ClubHeadDashboard from './pages/ClubHeadDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

/** Redirects logged-in users away from login/signup to their dashboard. */
function GuestOnly({ children }) {
  const { currentUser, booting } = useAuth();
  if (booting) return <BootSplash />;
  if (currentUser) {
    const to = currentUser.role === 'admin' ? '/admin' : currentUser.role === 'head' ? '/head' : '/dashboard';
    return <Navigate to={to} replace />;
  }
  return children;
}

function dashboardFor(user) {
  if (!user) return '/login';
  return user.role === 'admin' ? '/admin' : user.role === 'head' ? '/head' : '/dashboard';
}

export default function App() {
  const { currentUser, booting } = useAuth();

  if (booting) return <BootSplash />;

  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <GuestOnly>
              <Login />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <Signup />
            </GuestOnly>
          }
        />
        <Route path="/clubs" element={<ExploreClubs />} />
        <Route path="/clubs/:clubId" element={<ClubDetails />} />
        <Route path="/events" element={<Events />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* Protected */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['student', 'head', 'admin']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-clubs"
          element={
            <ProtectedRoute roles={['student', 'head', 'admin']}>
              <MyClubs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute roles={['student', 'head', 'admin']}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/head"
          element={
            <ProtectedRoute roles={['head', 'admin']}>
              <ClubHeadDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Convenience redirects */}
        <Route
          path="/login-as/:role"
          element={<Navigate to={dashboardFor(currentUser)} replace />}
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
