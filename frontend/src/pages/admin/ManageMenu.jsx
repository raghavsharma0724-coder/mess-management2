import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['Breakfast','Lunch','Dinner'];
const TIMES = { Breakfast: '7:30 AM – 9:00 AM', Lunch: '12:30 PM – 2:00 PM', Dinner: '7:00 PM – 8:30 PM' };

const emptyForm = { day: 'Monday', mealType: 'Breakfast', items: '', time: '' };

export default function ManageMenu() {
  const [menu, setMenu]         = useState([]);
  const [form, setForm]         = useState(emptyForm);
  const [editing, setEditing]   = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  const fetch = async () => {
    try { const r = await api.get('/menu'); setMenu(r.data.data); } catch(_){}
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditing(null); setShowModal(true); };
  const openEdit = (item) => {
    setForm({ day: item.day, mealType: item.mealType, items: item.items.join(', '), time: item.time });
    setEditing(item._id);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.items.trim()) return toast.error('Items cannot be empty');
    const payload = { ...form, items: form.items.split(',').map(s => s.trim()).filter(Boolean), time: form.time || TIMES[form.mealType] };
    setSaving(true);
    try {
      if (editing) { await api.put(`/menu/${editing}`, payload); toast.success('Menu updated'); }
      else          { await api.post('/menu', payload);           toast.success('Menu item added'); }
      setShowModal(false); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try { await api.delete(`/menu/${id}`); toast.success('Deleted'); fetch(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="flex-between mb-24 page-header" style={{ marginBottom: 24 }}>
        <div><h2>Manage Menu</h2><p>Add and edit weekly meal menu items.</p></div>
        <button id="add-menu-btn" className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
      </div>

      {menu.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🍽️</div><p>No menu items yet. Click "Add Item" to start.</p></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Day</th><th>Meal</th><th>Items</th><th>Time</th><th>Actions</th></tr></thead>
            <tbody>
              {menu.map(m => (
                <tr key={m._id}>
                  <td style={{ fontWeight: 500 }}>{m.day}</td>
                  <td><span className="badge badge-blue">{m.mealType}</span></td>
                  <td style={{ maxWidth: 280 }}>{m.items.join(', ')}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{m.time}</td>
                  <td>
                    <div className="flex gap-8">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>Edit</button>
                      <button className="btn btn-danger btn-sm"    onClick={() => handleDelete(m._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Day</label>
                <select className="form-select" value={form.day} onChange={e => setForm({...form, day: e.target.value})}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Meal Type</label>
                <select className="form-select" value={form.mealType} onChange={e => setForm({...form, mealType: e.target.value, time: TIMES[e.target.value]})}>
                  {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Items (comma-separated)</label>
                <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Idli, Sambar, Chutney"
                  value={form.items} onChange={e => setForm({...form, items: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" placeholder={TIMES[form.mealType]}
                  value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
