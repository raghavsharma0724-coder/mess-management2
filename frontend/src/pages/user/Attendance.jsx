import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const MEALS = ['Breakfast', 'Lunch', 'Dinner'];

export default function UserAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState('');
  const today = new Date().toISOString().split('T')[0];

  const fetchRecords = async () => {
    try {
      const { data } = await api.get('/attendance');
      setRecords(data.data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchRecords(); }, []);

  const todayRecords = records.filter(r => r.date === today);
  const isMarked = (meal) => todayRecords.some(r => r.mealType === meal);
  const getStatus = (meal) => todayRecords.find(r => r.mealType === meal)?.status;

  const markAttendance = async (mealType) => {
    setMarking(mealType);
    try {
      await api.post('/attendance', { date: today, mealType, status: 'present' });
      toast.success(`${mealType} attendance marked!`);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error marking attendance');
    }
    setMarking('');
  };

  const presentCount = records.filter(r => r.status === 'present').length;
  const totalCount = records.length;

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Attendance</h2>
        <p>Mark your meal attendance for today and view your history.</p>
      </div>

      {/* MARK TODAY */}
      <div className="card mb-24">
        <h3 style={{ marginBottom: 4 }}>Mark Today's Attendance</h3>
        <p style={{ marginBottom: 20, fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <div className="grid-3" style={{ gap: 12 }}>
          {MEALS.map(meal => (
            <div key={meal} style={{
              padding: '20px 16px', borderRadius: 'var(--radius)', textAlign: 'center',
              border: `2px solid ${isMarked(meal) ? 'var(--success)' : 'var(--border)'}`,
              background: isMarked(meal) ? 'var(--success-light)' : 'var(--surface-2)',
              transition: 'all 0.2s'
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>
                {meal === 'Breakfast' ? '🌅' : meal === 'Lunch' ? '☀️' : '🌙'}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>{meal}</div>
              {isMarked(meal) ? (
                <span className="badge badge-green">✓ {getStatus(meal)}</span>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => markAttendance(meal)}
                  disabled={marking === meal}>
                  {marking === meal ? '...' : 'Mark Present'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* STATS */}
      <div className="grid-2 mb-24" style={{ gap: 16 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>✅</div>
          <div className="stat-value">{presentCount}</div>
          <div className="stat-label">Total Present</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0f4ff' }}>📋</div>
          <div className="stat-value">{totalCount}</div>
          <div className="stat-label">Total Records</div>
        </div>
      </div>

      {/* HISTORY */}
      <h3 className="mb-16">Attendance History</h3>
      {records.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📋</div><p>No attendance records yet</p></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Meal</th><th>Status</th></tr></thead>
            <tbody>
              {records.slice(0, 30).map(r => (
                <tr key={r._id}>
                  <td>{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{r.mealType}</td>
                  <td><span className={`badge ${r.status === 'present' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
