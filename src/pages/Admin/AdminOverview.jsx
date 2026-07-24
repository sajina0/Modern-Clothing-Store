import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const formatCurrency = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const AdminOverview = ({ onNavigate }) => {
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const authHeader = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, ordersRes] = await Promise.all([
          fetch(`${API_BASE}/admin/stats`, { headers: authHeader }),
          fetch(`${API_BASE}/admin/orders`, { headers: authHeader }),
        ]);

        const statsData = await statsRes.json();
        const ordersData = await ordersRes.json();

        if (!statsRes.ok || !statsData.success) {
          throw new Error(statsData.message || 'Failed to load stats');
        }
        if (!ordersRes.ok || !ordersData.success) {
          throw new Error(ordersData.message || 'Failed to load recent orders');
        }

        setStats(statsData.data || {});
        // /admin/orders is already sorted newest-first — just take the top 5
        setRecentOrders((ordersData.data || []).slice(0, 5));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="admin-section">
      <h1 className="admin-section-title">Dashboard</h1>

      {error && <p className="admin-error">{error}</p>}

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.products ?? 0}</div>
          <div className="admin-stat-label">Total Products</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.orders ?? 0}</div>
          <div className="admin-stat-label">Total Orders</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.users ?? 0}</div>
          <div className="admin-stat-label">Total Users</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{formatCurrency(stats.revenue)}</div>
          <div className="admin-stat-label">Total Sales</div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2 className="admin-panel-title">Recent Orders</h2>
            <p className="admin-panel-subtitle">Latest customer transactions across all channels.</p>
          </div>
          {onNavigate && (
            <button className="admin-link-btn" onClick={() => onNavigate('orders')}>
              View All Orders
            </button>
          )}
        </div>

        {loading ? (
          <p className="admin-loading">Loading...</p>
        ) : recentOrders.length === 0 ? (
          <p className="admin-empty-msg">No orders yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="admin-order-id">#{order.id}</td>
                  <td>{order.customerName || '-'}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{formatCurrency(order.total)}</td>
                  <td>
                    <span className={`admin-status-badge admin-status-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {onNavigate && (
                      <button className="admin-link-btn" onClick={() => onNavigate('orders')}>
                        Details
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;