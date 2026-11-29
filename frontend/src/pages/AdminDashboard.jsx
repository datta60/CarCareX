import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import AutomotiveHero from '../components/AutomotiveHero';

export const AdminDashboard = ({ showToast }) => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalVehicles: 0, totalAppointments: 0, completedAppointments: 0 });
  const [filterRole, setFilterRole] = useState('all');
  const [loading, setLoading] = useState(true);

  // Delete modal state
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Change Password modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const pollingRef = useRef(null);

  useEffect(() => {
    fetchData(true);

    // Lightweight polling every 6 seconds for live presence updates
    pollingRef.current = setInterval(() => {
      fetchData(false);
    }, 6000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const fetchData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.allSettled([
        API.get('/users'),
        API.get('/users/stats'),
      ]);

      if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
        setUsers(usersRes.value);
      }

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
      }
    } catch (err) {
      if (isInitial) {
        showToast?.(err.message || 'Failed to load users', 'error');
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      await API.delete(`/users/${userToDelete._id}`);
      showToast?.('User deleted successfully', 'success');
      setUsers(prev => prev.filter(u => u._id !== userToDelete._id));
      setUserToDelete(null);
      // Refresh stats
      const newStats = await API.get('/users/stats').catch(() => null);
      if (newStats) setStats(newStats);
    } catch (err) {
      showToast?.(err.message || 'Failed to delete user', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const safeUsers = Array.isArray(users) ? users : [];
  const filteredUsers = filterRole === 'all' ? safeUsers : safeUsers.filter((u) => u.role === filterRole);

  const displayDate = (dateStr) => {
    if (!dateStr) return 'Not recorded';
    return new Date(dateStr).toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const displayDateTime = (dateStr) => {
    if (!dateStr) return 'Not recorded';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Not recorded';
    return d.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const openPasswordModal = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setShowPasswordModal(true);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError('New password must be at least 8 characters and include both letters and numbers.');
      return;
    }

    setChangingPassword(true);
    try {
      const res = await API.put('/auth/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordModal(false);
      showToast?.(res?.message || 'Admin password updated successfully!', 'success');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
    } finally {
      setChangingPassword(false);
    }
  };

  const adminUsersCount = safeUsers.filter(u => u.role === 'admin').length;

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Automotive Cinematic Video Hero */}
      <AutomotiveHero
        videoSrc="/videos/admin-workshop.mp4"
        posterSrc="/posters/admin-poster.jpg"
        badgeText="CarCareX Command Center"
        badgeIcon="fa-shield-halved"
        roleTag="System Administrator"
        title={`Command Center — ${user?.name || 'Admin'}`}
        subtitle="Live platform oversight: monitor workshop traffic, fleet records, service lifecycles, and user presence across the network."
        animationType="workshop-radar"
        actions={
          <button type="button" className="btn btn-secondary" onClick={openPasswordModal}>
            <i className="fa-solid fa-key"></i> Change Password
          </button>
        }
      />

      <div className="grid-stats">
        <StatCard
          icon="fa-users"
          number={users.length || stats.totalUsers || 0}
          label="Total Registered Users"
          accentColor="#318CE7"
        />
        <StatCard
          icon="fa-car-side"
          number={stats.totalVehicles || 0}
          label="Active Fleet Vehicles"
          accentColor="var(--color-gold)"
        />
        <StatCard
          icon="fa-clipboard-check"
          number={stats.totalAppointments || 0}
          label="Service Requests"
          accentColor="var(--color-success)"
        />
        <StatCard
          icon="fa-circle-check"
          number={stats.completedAppointments || 0}
          label="Completed Orders"
          accentColor="var(--color-warning)"
        />
      </div>

      <div className="glass-card" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            <i className="fa-solid fa-users-gear"></i> User Accounts & Presence Management
          </h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`btn btn-sm ${filterRole === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterRole('all')}
            >
              All ({safeUsers.length})
            </button>
            <button
              className={`btn btn-sm ${filterRole === 'owner' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterRole('owner')}
            >
              Owners ({safeUsers.filter((u) => u.role === 'owner').length})
            </button>
            <button
              className={`btn btn-sm ${filterRole === 'center' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterRole('center')}
            >
              Service Technicians ({safeUsers.filter((u) => u.role === 'center').length})
            </button>
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto', marginTop: '16px' }}>
          <table className="data-table admin-users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Registered</th>
                <th>Online Status</th>
                <th>Last Login</th>
                <th>Last Seen</th>
                <th>Account</th>
                <th className="col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '24px' }}>Loading accounts...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '24px' }}>No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isCurrent = String(u._id) === String(user?.id || user?._id);
                  const isSoleAdmin = u.role === 'admin' && adminUsersCount <= 1;

                  return (
                    <tr key={u._id}>
                      <td>
                        <span className="col-name-span" title={u.name}>
                          <strong>{u.name}</strong>
                        </span>
                      </td>
                      <td className="text-muted">
                        <span className="col-email-span" title={u.email}>
                          {u.email}
                        </span>
                      </td>
                      <td>{u.phone || 'N/A'}</td>
                      <td>
                        <span className={`user-role-pill role-${u.role}`}>
                          {u.role === 'center' ? 'Service Tech' : u.role === 'admin' ? 'Admin' : 'Owner'}
                        </span>
                      </td>
                      <td className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {displayDate(u.createdAt)}
                      </td>
                      <td>
                        {u.isOnline ? (
                          <span className="presence-pill presence-online">
                            <i className="fa-solid fa-circle" style={{ fontSize: '0.45rem' }}></i> Online
                          </span>
                        ) : (
                          <span className="presence-pill presence-offline">
                            <i className="fa-regular fa-circle" style={{ fontSize: '0.45rem' }}></i> Offline
                          </span>
                        )}
                      </td>
                      <td className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {displayDateTime(u.lastLoginAt)}
                      </td>
                      <td className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {displayDateTime(u.lastSeenAt)}
                      </td>
                      <td>
                        <span className="badge badge-active">
                          {u.status === 'disabled' ? 'Disabled' : 'Active'}
                        </span>
                      </td>
                      <td className="col-action">
                        {isCurrent ? (
                          <span style={{ fontSize: '0.76rem', color: 'var(--color-muted)', fontStyle: 'italic' }}>
                            (Current User)
                          </span>
                        ) : u.role === 'admin' || String(u.email || '').toLowerCase() === 'carcarex60@gmail.com' ? (
                          <span style={{ fontSize: '0.74rem', color: 'var(--color-gold)', fontWeight: 600 }}>
                            Protected Admin
                          </span>
                        ) : (
                          <button
                            className="btn btn-sm btn-danger"
                            style={{ padding: '4px 8px', fontSize: '0.74rem', gap: '4px' }}
                            onClick={() => setUserToDelete(u)}
                            disabled={isSoleAdmin}
                            title={isSoleAdmin ? 'Cannot delete the last remaining administrator' : 'Delete user'}
                          >
                            <i className="fa-solid fa-trash-can"></i> Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!userToDelete} onClose={() => !isDeleting && setUserToDelete(null)} title="Delete User">
        <div style={{ paddingBottom: '16px' }}>
          <p>Are you sure you want to delete this user? All associated vehicles, service requests, and notifications will be removed. This action cannot be undone.</p>
          <div style={{ marginTop: '12px', padding: '12px', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)' }}>
            <strong>{userToDelete?.name}</strong> ({userToDelete?.email})
            <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '4px' }}>
              Role: {userToDelete?.role === 'center' ? 'Service Technician' : userToDelete?.role === 'admin' ? 'System Admin' : 'Vehicle Owner'}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <button className="btn btn-secondary" onClick={() => setUserToDelete(null)} disabled={isDeleting}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={handleDeleteUser} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showPasswordModal}
        onClose={() => !changingPassword && setShowPasswordModal(false)}
        title="Change System Admin Password"
      >
        <form onSubmit={handleChangePassword} noValidate>
          {passwordError && (
            <div className="form-error-banner" role="alert" style={{ marginBottom: '12px' }}>
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{passwordError}</span>
            </div>
          )}
          <div className="form-group">
            <label htmlFor="admin-current-pw">Current Password</label>
            <input
              id="admin-current-pw"
              type="password"
              className="form-control"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="admin-new-pw">New Password</label>
            <input
              id="admin-new-pw"
              type="password"
              className="form-control"
              placeholder="Min 8 characters with letters and numbers"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="admin-confirm-pw">Confirm New Password</label>
            <input
              id="admin-confirm-pw"
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowPasswordModal(false)}
              disabled={changingPassword}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={changingPassword}>
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
