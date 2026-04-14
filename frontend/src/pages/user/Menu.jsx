import { useEffect, useState } from 'react';
import api from '../../api/axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['Breakfast', 'Lunch', 'Dinner'];
const TIMES = { Breakfast: '7:30 AM – 9:00 AM', Lunch: '12:30 PM – 2:00 PM', Dinner: '7:00 PM – 8:30 PM' };
const COLORS = { Breakfast: '#fffbeb', Lunch: '#f0fdf4', Dinner: '#f0f4ff' };

export default function UserMenu() {
  const [menu, setMenu] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const todayName = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  useEffect(() => {
    api.get('/menu').then(r => { setMenu(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const getItems = (day, meal) => {
    const found = menu.find(m => m.day === day && m.mealType === meal);
    return found ? found.items.join(', ') : '—';
  };

  const displayedMeals = filter === 'All' ? MEALS : [filter];

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="page-header flex-between">
        <div>
          <h2>Weekly Menu</h2>
          <p>Today: <strong>{todayName}</strong> · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</p>
        </div>
        <select className="form-select" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="All">All Meals</option>
          {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {DAYS.map(day => (
          <div key={day} className="card" style={{ padding: 0, overflow: 'hidden', border: day === todayName ? '2px solid var(--accent)' : undefined }}>
            <div style={{ padding: '12px 20px', background: day === todayName ? 'var(--accent)' : 'var(--surface-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: day === todayName ? '#fff' : 'var(--text-primary)' }}>{day}</span>
              {day === todayName && <span className="badge badge-blue" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>Today</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${displayedMeals.length}, 1fr)` }}>
              {displayedMeals.map(meal => (
                <div key={meal} style={{ padding: '16px 20px', background: COLORS[meal], borderLeft: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                    {meal}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>🕐 {TIMES[meal]}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>{getItems(day, meal)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
