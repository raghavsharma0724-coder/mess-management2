import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Reports() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [reply, setReply]         = useState({ id: null, text: '' });

  useEffect(() => {
    Promise.all([api.get('/feedback'), api.get('/reports')])
      .then(([fb, rp]) => { setFeedbacks(fb.data.data); setStats(rp.data.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleReply = async (id) => {
    if (!reply.text.trim()) return toast.error('Reply cannot be empty');
    try {
      await api.put(`/feedback/${id}/reply`, { adminReply: reply.text });
      toast.success('Reply sent');
      setReply({ id: null, text: '' });
      const fb = await api.get('/feedback');
      setFeedbacks(fb.data.data);
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Reports & Feedback</h2>
        <p>Overview of system activity and all student feedback.</p>
      </div>

      {/* SUMMARY STATS */}
      {stats && (
        <div className="grid-4 mb-24" style={{ gap: 16 }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e8f4fd' }}>👥</div>
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f0fdf4' }}>✅</div>
            <div className="stat-value">{stats.totalAttendance}</div>
            <div className="stat-label">Meals Attended</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fffbeb' }}>₹</div>
            <div className="stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
            <div className="stat-label">Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fdf4ff' }}>⭐</div>
            <div className="stat-value">{stats.avgRating}/5</div>
            <div className="stat-label">Avg Rating</div>
          </div>
        </div>
      )}

      {/* PAYMENT STATUS */}
      {stats && (
        <div className="card mb-24">
          <h3 className="mb-16">Payment Summary</h3>
          <div className="grid-3" style={{ gap: 16 }}>
            <div style={{ textAlign: 'center', padding: 20, background: '#f0fdf4', borderRadius: 'var(--radius)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#15803d' }}>{stats.paidPayments}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Paid</div>
            </div>
            <div style={{ textAlign: 'center', padding: 20, background: '#fffbeb', borderRadius: 'var(--radius)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#b45309' }}>{stats.pendingPayments}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Pending</div>
            </div>
            <div style={{ textAlign: 'center', padding: 20, background: '#fff1f0', borderRadius: 'var(--radius)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--danger)' }}>{stats.overduePayments}</div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>Overdue</div>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK LIST */}
      <h3 className="mb-16">Student Feedback</h3>
      {feedbacks.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">💬</div><p>No feedback submitted yet</p></div>
      ) : feedbacks.map(f => (
        <div key={f._id} className="card mb-16" style={{ padding: 20 }}>
          <div className="flex-between mb-8">
            <div className="flex gap-12">
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e8f4fd', display:'flex',alignItems:'center',justifyContent:'center', fontWeight:700, color:'var(--accent)' }}>
                {f.userId?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.userId?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.userId?.email}</div>
              </div>
            </div>
            <div className="flex gap-8">
              <span className="badge badge-blue">{f.mealType}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.date}</span>
            </div>
          </div>
          <div className="flex gap-4 mb-8">
            {[1,2,3,4,5].map(s => (
              <span key={s} style={{ color: s <= f.rating ? 'var(--warning)' : '#d1d1d6', fontSize: '1rem' }}>★</span>
            ))}
          </div>
          <p style={{ fontSize: '0.9rem', marginBottom: 12 }}>{f.message}</p>
          {f.adminReply && (
            <div style={{ background: 'var(--accent-light)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>Your Reply</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: 4 }}>{f.adminReply}</p>
            </div>
          )}
          {reply.id === f._id ? (
            <div className="flex gap-8" style={{ alignItems: 'flex-start' }}>
              <textarea className="form-textarea" style={{ flex: 1, minHeight: 70 }} placeholder="Write a reply..."
                value={reply.text} onChange={e => setReply({...reply, text: e.target.value})} />
              <div className="flex" style={{ flexDirection: 'column', gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={() => handleReply(f._id)}>Send</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setReply({ id: null, text: '' })}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setReply({ id: f._id, text: f.adminReply || '' })}>
              {f.adminReply ? 'Edit Reply' : 'Reply'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
