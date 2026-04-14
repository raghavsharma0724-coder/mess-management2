import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function UserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ attended: 0, pending: 0, totalFeedback: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [attRes, payRes, fbRes] = await Promise.all([
          api.get('/attendance'),
          api.get('/payments'),
          api.get('/feedback/mine'),
        ]);
        setStats({
          attended: attRes.data.data.filter(a => a.status === 'present').length,
          pending: payRes.data.data.filter(p => p.status === 'pending' || p.status === 'overdue').length,
          totalFeedback: fbRes.data.data.length,
        });
      } catch (_) {}
      setLoading(false);
    };
    fetchStats();
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const quickLinks = [
    { to: '/dashboard/menu',       icon: '🍽️', label: 'View Menu',        color: '#e8f4fd', border: '#cce3f8' },
    { to: '/dashboard/attendance', icon: '✅',  label: 'Mark Attendance',  color: '#f0fdf4', border: '#bbf7d0' },
    { to: '/dashboard/payments',   icon: '💳',  label: 'My Payments',      color: '#fffbeb', border: '#fed7aa' },
    { to: '/dashboard/feedback',   icon: '⭐',  label: 'Give Feedback',    color: '#fdf4ff', border: '#e9d5ff' },
  ];

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Hello, {user?.name?.split(' ')[0]} 👋</h2>
        <p>{today}</p>
      </div>

      {/* STATS */}
      <div className="grid-3 mb-24">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f4fd' }}>✅</div>
          <div className="stat-value">{loading ? '—' : stats.attended}</div>
          <div className="stat-label">Meals Attended</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb' }}>💳</div>
          <div className="stat-value">{loading ? '—' : stats.pending}</div>
          <div className="stat-label">Pending Payments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fdf4ff' }}>⭐</div>
          <div className="stat-value">{loading ? '—' : stats.totalFeedback}</div>
          <div className="stat-label">Feedbacks Given</div>
        </div>
      </div>

      {/* QUICK LINKS */}
      <div className="mb-8"><h3>Quick Actions</h3></div>
      <div className="grid-2" style={{ gap: 16, marginTop: 12 }}>
        {quickLinks.map(({ to, icon, label, color, border }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ background: color, border: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
              <span style={{ fontSize: '1.8rem' }}>{icon}</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1rem' }}>{label}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* INFO CARD */}
      <div className="card mt-24" style={{ background: 'linear-gradient(135deg, #0071e3, #34aadc)', border: 'none' }}>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', marginBottom: 4 }}>Room Number</p>
        <h3 style={{ color: '#fff', fontSize: '1.3rem' }}>{user?.roomNo || 'Not set'}</h3>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginTop: 8 }}>
          {user?.phone ? `📞 ${user.phone}` : 'No phone on record'}
        </p>
      </div>
    </div>
  );
}
