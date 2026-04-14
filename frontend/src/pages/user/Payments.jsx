import { useEffect, useState } from 'react';
import api from '../../api/axios';

const statusBadge = (s) => {
  if (s === 'paid')    return <span className="badge badge-green">Paid</span>;
  if (s === 'overdue') return <span className="badge badge-red">Overdue</span>;
  return <span className="badge badge-yellow">Pending</span>;
};

export default function UserPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments')
      .then(r => { setPayments(r.data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const total    = payments.reduce((s, p) => s + p.amount, 0);
  const paid     = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pending  = payments.filter(p => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>My Payments</h2>
        <p>Track your monthly mess dues and payment history.</p>
      </div>

      <div className="grid-3 mb-24" style={{ gap: 16 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0f4ff' }}>₹</div>
          <div className="stat-value">₹{total.toLocaleString()}</div>
          <div className="stat-label">Total Billed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>✓</div>
          <div className="stat-value">₹{paid.toLocaleString()}</div>
          <div className="stat-label">Amount Paid</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fffbeb' }}>⏳</div>
          <div className="stat-value">₹{pending.toLocaleString()}</div>
          <div className="stat-label">Amount Due</div>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">💳</div><p>No payment records found</p></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Month</th><th>Amount</th><th>Due Date</th><th>Paid On</th><th>Method</th><th>Status</th></tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 500 }}>{p.month}</td>
                  <td>₹{p.amount.toLocaleString()}</td>
                  <td>{new Date(p.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  <td>{p.paidDate ? new Date(p.paidDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}</td>
                  <td><span style={{ textTransform: 'capitalize' }}>{p.method || '—'}</span></td>
                  <td>{statusBadge(p.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
