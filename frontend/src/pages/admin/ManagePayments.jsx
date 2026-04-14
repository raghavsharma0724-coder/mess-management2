import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const statusBadge = (s) => {
  if (s === 'paid')    return <span className="badge badge-green">Paid</span>;
  if (s === 'overdue') return <span className="badge badge-red">Overdue</span>;
  return <span className="badge badge-yellow">Pending</span>;
};

const emptyForm = { userId: '', amount: '', month: '', dueDate: '', notes: '' };

export default function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [users, setUsers]       = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({ id: null, status: '', method: '', paidDate: '' });

  const fetch = async () => {
    try {
      const [pRes, uRes] = await Promise.all([api.get('/payments/all'), api.get('/admin/users')]);
      setPayments(pRes.data.data);
      setUsers(uRes.data.data.filter(u => u.role === 'user'));
    } catch(_) {}
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/payments', { ...form, amount: Number(form.amount) });
      toast.success('Payment record created');
      setShowModal(false); setForm(emptyForm); fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleStatusUpdate = async (p) => {
    try {
      await api.put(`/payments/${p._id}`, { status: statusUpdate.status, method: statusUpdate.method, paidDate: statusUpdate.paidDate || null });
      toast.success('Payment updated');
      setStatusUpdate({ id: null, status: '', method: '', paidDate: '' });
      fetch();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payment record?')) return;
    try { await api.delete(`/payments/${id}`); toast.success('Deleted'); fetch(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="flex-between mb-16 page-header" style={{ marginBottom: 16 }}>
        <div><h2>Manage Payments</h2><p>Create and track student mess fee records.</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Payment</button>
      </div>

      <div className="grid-2 mb-24" style={{ gap: 16 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>✓</div>
          <div className="stat-value">₹{totalRevenue.toLocaleString()}</div>
          <div className="stat-label">Total Collected</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb' }}>⏳</div>
          <div className="stat-value">₹{totalPending.toLocaleString()}</div>
          <div className="stat-label">Total Pending</div>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">💳</div><p>No payment records yet</p></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Month</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {payments.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 500 }}>{p.userId?.name}</td>
                  <td>{p.month}</td>
                  <td>₹{p.amount.toLocaleString()}</td>
                  <td>{new Date(p.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  <td>{statusBadge(p.status)}</td>
                  <td>
                    <div className="flex gap-8">
                      <button className="btn btn-secondary btn-sm"
                        onClick={() => setStatusUpdate({ id: p._id, status: p.status, method: p.method||'', paidDate: p.paidDate ? p.paidDate.split('T')[0] : '' })}>
                        Update
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Payment Record</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Student</label>
                <select className="form-select" value={form.userId} onChange={e => setForm({...form, userId: e.target.value})} required>
                  <option value="">Select student</option>
                  {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.roomNo || 'no room'})</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input className="form-input" type="number" placeholder="3000" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Month</label>
                  <input className="form-input" placeholder="April 2026" value={form.month} onChange={e => setForm({...form, month: e.target.value})} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STATUS UPDATE MODAL */}
      {statusUpdate.id && (
        <div className="modal-overlay" onClick={() => setStatusUpdate({ id: null, status: '', method: '', paidDate: '' })}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Payment Status</h3>
              <button className="modal-close" onClick={() => setStatusUpdate({ id: null, status: '', method: '', paidDate: '' })}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={statusUpdate.status} onChange={e => setStatusUpdate({...statusUpdate, status: e.target.value})}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-select" value={statusUpdate.method} onChange={e => setStatusUpdate({...statusUpdate, method: e.target.value})}>
                <option value="">—</option>
                <option value="cash">Cash</option>
                <option value="online">Online</option>
                <option value="upi">UPI</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Paid Date</label>
              <input className="form-input" type="date" value={statusUpdate.paidDate} onChange={e => setStatusUpdate({...statusUpdate, paidDate: e.target.value})} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setStatusUpdate({ id: null, status: '', method: '', paidDate: '' })}>Cancel</button>
              <button className="btn btn-primary" onClick={() => handleStatusUpdate(payments.find(p => p._id === statusUpdate.id))}>Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
