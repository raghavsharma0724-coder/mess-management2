import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Layout.css';

const navItems = [
  { to: '/admin',             icon: '⊞', label: 'Dashboard' },
  { to: '/admin/menu',        icon: '🍽', label: 'Manage Menu' },
  { to: '/admin/users',       icon: '👥', label: 'Users' },
  { to: '/admin/attendance',  icon: '✓',  label: 'Attendance' },
  { to: '/admin/payments',    icon: '₹',  label: 'Payments' },
  { to: '/admin/reports',     icon: '📊', label: 'Reports' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <div className="layout">
      <aside className="sidebar sidebar-admin">
        <div className="sidebar-logo">
          <span className="logo-icon">🍽️</span>
          <span className="logo-text">MessHub</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar admin-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Admin</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
