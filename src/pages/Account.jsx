import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Account.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const statusColors = {
  pending: '#e0a800',
  processing: '#0d6efd',
  shipped: '#6f42c1',
  delivered: '#198754',
  cancelled: '#dc3545',
  refunded: '#6c757d',
};

const Account = () => {
  const token = localStorage.getItem('token');
  const authHeader = { Authorization: `Bearer ${token}` };
  const location = useLocation();
  const justPlacedOrderId = location.state?.justPlacedOrderId;

  const [activeTab, setActiveTab] = useState(justPlacedOrderId ? 'orders' : 'profile');

  // Profile state
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '' });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeader });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load profile');
      setProfile(data.user);
      setProfileForm({
        name: data.user.name || '',
        phone: data.user.phone || '',
        address: data.user.address || '',
      });
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_BASE}/orders`, { headers: authHeader });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to load orders');
      setOrders(data.data || []);
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchOrders();
  }, []);

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setProfileSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/updateprofile`, {
        method: 'PUT',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update profile');
      setProfileMsg('Profile updated successfully');
      fetchProfile();
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePwChange = (e) => {
    setPwForm({ ...pwForm, [e.target.name]: e.target.value });
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwError('');
    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/changepassword`, {
        method: 'PUT',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to change password');
      setPwMsg('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="account-page">
      <h1>My Account</h1>

      <div className="account-tabs">
        <button
          className={activeTab === 'profile' ? 'active' : ''}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
        <button
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
        <button
          className={activeTab === 'password' ? 'active' : ''}
          onClick={() => setActiveTab('password')}
        >
          Change Password
        </button>
      </div>

      {activeTab === 'profile' && (
        <div className="account-section">
          {profileLoading ? (
            <p>Loading profile...</p>
          ) : (
            <form onSubmit={handleProfileSubmit} className="account-form">
              <label>
                Name
                <input
                  type="text"
                  name="name"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  required
                />
              </label>
              <label>
                Email
                <input type="email" value={profile?.email || ''} disabled />
              </label>
              <label>
                Phone
                <input
                  type="text"
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  placeholder="98XXXXXXXX"
                />
              </label>
              <label>
                Address
                <textarea
                  name="address"
                  value={profileForm.address}
                  onChange={handleProfileChange}
                  rows={3}
                  placeholder="Street, city, district"
                />
              </label>

              {profileMsg && <p className="account-success">{profileMsg}</p>}
              {profileError && <p className="account-error">{profileError}</p>}

              <button type="submit" disabled={profileSaving}>
                {profileSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="account-section">
          {justPlacedOrderId && !ordersLoading && !ordersError && (
            <p className="account-success">
              Order #{justPlacedOrderId} placed successfully! 🎉
            </p>
          )}
          {ordersLoading ? (
            <p>Loading orders...</p>
          ) : ordersError ? (
            <p className="account-error">{ordersError}</p>
          ) : orders.length === 0 ? (
            <p>You haven't placed any orders yet. <Link to="/">Start shopping</Link></p>
          ) : (
            <div className="order-list">
              {orders.map((order) => (
                <div
                  className={`order-card${Number(order.id) === Number(justPlacedOrderId) ? ' order-card-highlight' : ''}`}
                  key={order.id}
                >
                  <div className="order-card-header">
                    <span className="order-id">Order #{order.id}</span>
                    <span
                      className="order-status"
                      style={{ backgroundColor: statusColors[order.status] || '#999' }}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="order-card-body">
                    <span>Placed: {new Date(order.createdAt || order.created_at).toLocaleDateString()}</span>
                    <span>Total: Rs {Number(order.total).toLocaleString('en-IN')}</span>
                    <span>Payment: {order.paymentMethod || order.payment_method}</span>
                  </div>
                  {order.trackingNumber && (
                    <div className="order-tracking">Tracking: {order.trackingNumber}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'password' && (
        <div className="account-section">
          <form onSubmit={handlePwSubmit} className="account-form">
            <label>
              Current Password
              <input
                type="password"
                name="currentPassword"
                value={pwForm.currentPassword}
                onChange={handlePwChange}
                required
                autoComplete="current-password"
              />
            </label>
            <label>
              New Password
              <input
                type="password"
                name="newPassword"
                value={pwForm.newPassword}
                onChange={handlePwChange}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </label>

            {pwMsg && <p className="account-success">{pwMsg}</p>}
            {pwError && <p className="account-error">{pwError}</p>}

            <button type="submit" disabled={pwSaving}>
              {pwSaving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Account;