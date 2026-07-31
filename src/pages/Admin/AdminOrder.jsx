import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [rowErrors, setRowErrors] = useState({});

  const token = localStorage.getItem('token');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Admin order listing lives under /admin/orders, not /orders/all
      const res = await fetch(`${API_BASE}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to load orders');
      setOrders(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setRowErrors((prev) => ({ ...prev, [orderId]: null }));
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        // Surface the real server response so we're not guessing why it failed.
        console.error(`Status update failed for order #${orderId}:`, res.status, data);
        throw new Error(data.message ? `${data.message} (HTTP ${res.status})` : `Request failed (HTTP ${res.status})`);
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      setRowErrors((prev) => ({
        ...prev,
        [orderId]: err.message || 'Something went wrong updating this order.',
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p className="admin-loading">Loading orders...</p>;

  return (
    <div className="admin-section">
      <h1 className="admin-section-title">Orders</h1>
      {error && <p className="admin-error">{error}</p>}

      {orders.length === 0 ? (
        <p className="admin-empty-msg">No orders yet.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="admin-order-id">#{order.id}</td>
                <td>{order.customerName || order.customerEmail || `User #${order.userId}`}</td>
                <td>
                  {Array.isArray(order.items) && order.items.length > 0
                    ? order.items.map((i) => `Product #${i.productId} ×${i.quantity}`).join(', ')
                    : '—'}
                </td>
                <td>Rs. {Number(order.total || 0).toLocaleString('en-IN')}</td>
                <td>
                  <select
                    value={order.status || 'pending'}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                  {rowErrors[order.id] && (
                    <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>
                      {rowErrors[order.id]}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminOrders;