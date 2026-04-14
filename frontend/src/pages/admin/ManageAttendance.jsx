import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function ManageAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState({ date: '', mealType: '' });

  useEffect(() => {
    api.get('/attendance/all')
      .then(r => { setRecords(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = records.filter(r => {
    const d = filter.date     ? r.date === filter.date : true;
    const m = filter.mealType ? r.mealType === filter.mealType : true;
    return d && m;
  });

  const presentCount = filtered.filter(r => r.status === 'present').length;

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>Attendance Records</h2>
        <p>View all student meal attendance across all dates.</p>
      </div>

      {/* FILTERS */}
      <div className="flex gap-12 mb-24" style={{ flexWrap: 'wrap' }}>
        <input type="date" className="form-input" style={{ width: 'auto' }}
          value={filter.date} onChange={e => setFilter({...filter, date: e.target.value})} />
        <select className="form-select" style={{ width: 'auto' }}
          value={filter.mealType} onChange={e => setFilter({...filter, mealType: e.target.value})}>
          <option value="">All Meals</option>
          <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
        </select>
        <button className="btn btn-secondary btn-sm" onClick={() => setFilter({ date: '', mealType: '' })}>Clear</button>
        <span style={{ marginLeft: 'auto', fontSize: '0.9rem', color: 'var(--text-secondary)', alignSelf: 'center' }}>
          <strong>{presentCount}</strong> present / <strong>{filtered.length}</strong> total
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📋</div><p>No records found</p></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Room</th><th>Date</th><th>Meal</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 500 }}>{r.userId?.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{r.userId?.roomNo || '—'}</td>
                  <td>{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td><span className="badge badge-blue">{r.mealType}</span></td>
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
