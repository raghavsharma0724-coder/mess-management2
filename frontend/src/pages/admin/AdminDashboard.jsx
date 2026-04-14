import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports')
      .then(r => { setStats(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  const cards = [
    { icon: '👥', label: 'Total Students', value: stats?.totalUsers ?? '—', bg: '#e8f4fd' },
    { icon: '✅', label: 'Meals Attended',  value: stats?.totalAttendance ?? '—', bg: '#f0fdf4' },
    { icon: '₹',  label: 'Revenue Collected', value: stats ? `₹${stats.totalRevenue.toLocaleString()}` : '—', bg: '#fffbeb' },
    { icon: '⏳', label: 'Pending Payments', value: stats?.pendingPayments ?? '—', bg: '#fff1f0' },
    { icon: '⭐', label: 'Avg. Rating',    value: stats ? `${stats.avgRating}/5` : '—', bg: '#fdf4ff' },
    { icon: '💬', label: 'Total Feedback', value: stats?.totalFeedback ?? '—', bg: '#f0f4ff' },
  ];

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <p>Welcome back, <strong>{user?.name}</strong>. Here's what's happening today.</p>
      </div>

      <div className="grid-3 mb-24" style={{ gap: 16 }}>
        {cards.map(({ icon, label, value, bg }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}>{icon}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Attendance by Meal */}
      {stats?.attendanceByMeal && (
        <div className="card">
          <h3 className="mb-16">Attendance by Meal Type</h3>
          <div className="grid-3" style={{ gap: 16 }}>
            {Object.entries(stats.attendanceByMeal).map(([meal, count]) => {
              const colors = { Breakfast: { bg: '#fffbeb', accent: '#b45309' }, Lunch: { bg: '#f0fdf4', accent: '#15803d' }, Dinner: { bg: '#f0f4ff', accent: '#4338ca' } };
              const c = colors[meal];
              return (
                <div key={meal} style={{ background: c.bg, borderRadius: 'var(--radius)', padding: 20, textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 8 }}>
                    {meal === 'Breakfast' ? '🌅' : meal === 'Lunch' ? '☀️' : '🌙'}
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 700, color: c.accent }}>{count}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>{meal}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
