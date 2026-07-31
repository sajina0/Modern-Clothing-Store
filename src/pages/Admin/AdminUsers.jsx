import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const ROLE_OPTIONS = ['user', 'admin'];

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [rowErrors, setRowErrors] = useState({});

  const token = localStorage.getItem('token');
  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Failed to load users');
        }
        setUsers(data.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingId(userId);
    setRowErrors((prev) => ({ ...prev, [userId]: null }));
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message ? `${data.message} (HTTP ${res.status})` : `Request failed (HTTP ${res.status})`);
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      setRowErrors((prev) => ({
        ...prev,
        [userId]: err.message || 'Something went wrong updating this role.',
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p className="admin-loading">Loading users...</p>;

  return (
    <div className="admin-section">
      <h1 className="admin-section-title">Users</h1>
      {error && <p className="admin-error">{error}</p>}

      {users.length === 0 ? (
        <p className="admin-empty-msg">No users found.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = currentUser && Number(currentUser.id) === Number(u.id);
              return (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role === 'admin' ? 'admin' : 'user'}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={updatingId === u.id || isSelf}
                      title={isSelf ? "You can't change your own role" : undefined}
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r === 'admin' ? 'Admin' : 'Customer'}
                        </option>
                      ))}
                    </select>
                    {rowErrors[u.id] && (
                      <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0' }}>
                        {rowErrors[u.id]}
                      </p>
                    )}
                  </td>
                  <td>
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })
                      : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminUsers;