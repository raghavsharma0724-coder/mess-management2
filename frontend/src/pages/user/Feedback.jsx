import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'General'];

function StarRating({ value, onChange }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          className={`star ${s <= value ? 'active' : ''}`}
          onClick={() => onChange(s)}
        >★</span>
      ))}
    </div>
  );
}

export default function UserFeedback() {
  const [form, setForm] = useState({ mealType: 'General', rating: 0, message: '' });
  const [history, setHistory] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/feedback/mine');
      setHistory(data.data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) return toast.error('Please select a star rating');
    if (!form.message.trim()) return toast.error('Please write a message');
    setSubmitting(true);
    try {
      await api.post('/feedback', { ...form, date: new Date().toISOString().split('T')[0] });
      toast.success('Feedback submitted!');
      setForm({ mealType: 'General', rating: 0, message: '' });
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting feedback');
    }
    setSubmitting(false);
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Feedback</h2>
        <p>Share your thoughts to help us improve the mess experience.</p>
      </div>

      <div className="grid-2" style={{ gap: 24, alignItems: 'start' }}>
        {/* SUBMIT FORM */}
        <div className="card">
          <h3 className="mb-16">Submit Feedback</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Meal Type</label>
              <select className="form-select" value={form.mealType} onChange={e => setForm({ ...form, mealType: e.target.value })}>
                {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <StarRating value={form.rating} onChange={v => setForm({ ...form, rating: v })} />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="form-textarea"
                placeholder="Tell us about your experience..."
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>

        {/* HISTORY */}
        <div>
          <h3 className="mb-16">My Feedback History</h3>
          {loading ? <div className="spinner-wrap"><div className="spinner" /></div> :
           history.length === 0 ? <div className="empty-state"><div className="empty-icon">💬</div><p>No feedback submitted yet</p></div> :
           history.map(f => (
            <div key={f._id} className="card mb-16" style={{ padding: 20 }}>
              <div className="flex-between mb-8">
                <span className="badge badge-blue">{f.mealType}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.date}</span>
              </div>
              <div className="stars mb-8" style={{ gap: 2 }}>
                {[1,2,3,4,5].map(s => (
                  <span key={s} style={{ color: s <= f.rating ? 'var(--warning)' : '#d1d1d6', fontSize: '1rem' }}>★</span>
                ))}
              </div>
              <p style={{ fontSize: '0.9rem', marginBottom: f.adminReply ? 12 : 0 }}>{f.message}</p>
              {f.adminReply && (
                <div style={{ background: 'var(--accent-light)', borderRadius: 8, padding: '10px 14px', marginTop: 8 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)' }}>Admin Reply</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: 4 }}>{f.adminReply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
