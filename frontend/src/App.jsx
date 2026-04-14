import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public pages
import Home    from './pages/Home';
import Login   from './pages/Login';
import Signup  from './pages/Signup';

// User pages
import UserLayout     from './components/UserLayout';
import UserDashboard  from './pages/user/Dashboard';
import UserMenu       from './pages/user/Menu';
import UserAttendance from './pages/user/Attendance';
import UserPayments   from './pages/user/Payments';
import UserFeedback   from './pages/user/Feedback';

// Admin pages
import AdminLayout     from './components/AdminLayout';
import AdminDashboard  from './pages/admin/AdminDashboard';
import ManageMenu      from './pages/admin/ManageMenu';
import ManageUsers     from './pages/admin/ManageUsers';
import ManageAttendance from './pages/admin/ManageAttendance';
import ManagePayments  from './pages/admin/ManagePayments';
import Reports         from './pages/admin/Reports';

const PrivateRoute = ({ children, adminRequired = false }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminRequired && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
};

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/" element={<Home />} />
    <Route path="/login"  element={<GuestRoute><Login /></GuestRoute>} />
    <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />

    {/* User routes */}
    <Route path="/dashboard" element={<PrivateRoute><UserLayout /></PrivateRoute>}>
      <Route index element={<UserDashboard />} />
      <Route path="menu"       element={<UserMenu />} />
      <Route path="attendance" element={<UserAttendance />} />
      <Route path="payments"   element={<UserPayments />} />
      <Route path="feedback"   element={<UserFeedback />} />
    </Route>

    {/* Admin routes */}
    <Route path="/admin" element={<PrivateRoute adminRequired><AdminLayout /></PrivateRoute>}>
      <Route index element={<AdminDashboard />} />
      <Route path="menu"       element={<ManageMenu />} />
      <Route path="users"      element={<ManageUsers />} />
      <Route path="attendance" element={<ManageAttendance />} />
      <Route path="payments"   element={<ManagePayments />} />
      <Route path="reports"    element={<Reports />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
