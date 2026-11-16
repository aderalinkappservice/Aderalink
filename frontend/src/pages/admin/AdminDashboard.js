import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LuUsers,
  LuHouse,
  LuShieldAlert,
  LuActivity,
  LuSearch,
  LuRefreshCw,
  LuCircleCheck,
  LuBan,
  LuTrash2,
  LuExternalLink,
  LuShieldCheck,
  LuPhone,
  LuMail,
  LuCalendar,
  LuEye,
  LuEyeOff,
  LuLock,
  LuKey,
} from 'react-icons/lu';
import { apiFetch } from '../../api';
import { useI18n } from '../../i18n';
import { getLocationLabel } from '../../constants/locationOptions';
import Modal from '../../components/Modal';
import normalizeImageUrl from '../../utils/normalizeImageUrl';
import getPropertyPlaceholder from '../../utils/propertyPlaceholders';
import BackToListings from '../../components/BackToListings';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [adminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adminUser') || '{}');
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'properties' | 'reports' | 'verifications'
  const [metrics, setMetrics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [propertiesList, setPropertiesList] = useState([]);
  const [reportsList, setReportsList] = useState([]);
  const [verificationsList, setVerificationsList] = useState([]);
  const [verificationFilter, setVerificationFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // Filters & Search
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');

  const [propSearch, setPropSearch] = useState('');
  const [propAvailabilityFilter, setPropAvailabilityFilter] = useState('all');

  const [reportStatusFilter, setReportStatusFilter] = useState('all');

  // Verification Review Modal State
  const [verifyModal, setVerifyModal] = useState({
    isOpen: false,
    user: null,
    action: 'approved',
    feedback: '',
  });
  const [previewDocUrl, setPreviewDocUrl] = useState(null);

  // Confirmation Modals
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  // Change Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwShowCurrent, setPwShowCurrent] = useState(false);
  const [pwShowNew, setPwShowNew] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPwError('');

    if (!pwCurrent || !pwNew) {
      setPwError(t('Please fill in both current and new passwords'));
      return;
    }
    if (pwNew.length < 6) {
      setPwError(t('New password must be at least 6 characters'));
      return;
    }
    if (pwNew !== pwConfirm) {
      setPwError(t('New passwords do not match'));
      return;
    }

    setPwLoading(true);
    try {
      await apiFetch('/admin/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      setIsPasswordModalOpen(false);
      setPwCurrent('');
      setPwNew('');
      setPwConfirm('');
      showNotification(t('Admin password updated successfully!'));
    } catch (err) {
      setPwError(err.message || 'Failed to update password');
    } finally {
      setPwLoading(false);
    }
  };

  const showNotification = (msg) => {
    setActionMessage(msg);
    setTimeout(() => {
      setActionMessage('');
    }, 4000);
  };

  const fetchMetrics = useCallback(async () => {
    try {
      const data = await apiFetch('/admin/metrics');
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (userSearch) params.set('q', userSearch);
      if (userRoleFilter !== 'all') params.set('role', userRoleFilter);
      if (userStatusFilter !== 'all') params.set('status', userStatusFilter);

      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch(`/admin/users${query}`);
      setUsersList(data || []);
    } catch (err) {
      console.error('Failed to load users:', err);
      setError(err.message || 'Failed to load users');
    }
  }, [userSearch, userRoleFilter, userStatusFilter]);

  const fetchProperties = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (propSearch) params.set('q', propSearch);
      if (propAvailabilityFilter !== 'all')
        params.set('availability', propAvailabilityFilter);

      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch(`/admin/properties${query}`);
      setPropertiesList(data || []);
    } catch (err) {
      console.error('Failed to load properties:', err);
    }
  }, [propSearch, propAvailabilityFilter]);

  const fetchReports = useCallback(async () => {
    try {
      const query =
        reportStatusFilter !== 'all' ? `?status=${reportStatusFilter}` : '';
      const data = await apiFetch(`/admin/reports${query}`);
      setReportsList(data || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
    }
  }, [reportStatusFilter]);

  const fetchVerifications = useCallback(async () => {
    try {
      const query =
        verificationFilter !== 'all' ? `?status=${verificationFilter}` : '';
      const data = await apiFetch(`/admin/verifications${query}`);
      setVerificationsList(data || []);
    } catch (err) {
      console.error('Failed to load verifications:', err);
    }
  }, [verificationFilter]);

  const refreshAllData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await Promise.all([
        fetchMetrics(),
        fetchUsers(),
        fetchProperties(),
        fetchReports(),
        fetchVerifications(),
      ]);
    } catch (err) {
      setError(err.message || 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  }, [fetchMetrics, fetchUsers, fetchProperties, fetchReports, fetchVerifications]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);

  const handleReviewVerification = async (targetUserId, status, feedback = '') => {
    try {
      await apiFetch(`/admin/verifications/${targetUserId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminFeedback: feedback }),
      });
      showNotification(
        status === 'approved'
          ? t('Landlord identity verified and approved!')
          : t('Verification request updated.')
      );
      setVerifyModal({
        isOpen: false,
        user: null,
        action: 'approved',
        feedback: '',
      });
      fetchVerifications();
      fetchMetrics();
      fetchUsers();
    } catch (err) {
      alert(err.message || 'Failed to update verification request');
    }
  };

  // Listen for admin session expiration
  useEffect(() => {
    const handleAdminExpired = () => {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      navigate('/admin-portal/login', { replace: true });
    };
    window.addEventListener('admin:expired', handleAdminExpired);
    return () => window.removeEventListener('admin:expired', handleAdminExpired);
  }, [navigate]);

  // Handle User Status Toggle (Suspend / Reactivate)
  const handleToggleUserStatus = (targetUser) => {
    const isCurrentlyActive = targetUser.isActive !== false;
    const newStatus = !isCurrentlyActive;
    const actionLabel = newStatus ? 'Reactivate' : 'Suspend';

    setConfirmModal({
      isOpen: true,
      title: `${actionLabel} User Account`,
      message: `Are you sure you want to ${actionLabel.toLowerCase()} account for ${targetUser.name} (${targetUser.email})? ${
        !newStatus
          ? 'They will no longer be able to log in or post new listings.'
          : 'They will regain access to their account.'
      }`,
      onConfirm: async () => {
        try {
          await apiFetch(`/admin/users/${targetUser._id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: newStatus }),
          });
          showNotification(
            `User ${targetUser.email} has been ${newStatus ? 'reactivated' : 'suspended'}.`
          );
          fetchUsers();
          fetchMetrics();
        } catch (err) {
          alert(err.message || 'Failed to update user status');
        }
      },
    });
  };

  // Handle User Landlord Role Toggle (Promote / Demote)
  const handleToggleLandlordRole = (targetUser) => {
    const roles = Array.isArray(targetUser.role)
      ? targetUser.role
      : [targetUser.role || 'tenant'];
    const isLandlord = roles.includes('landlord');
    const newRoles = isLandlord
      ? roles.filter((r) => r !== 'landlord')
      : [...roles, 'landlord'];

    if (newRoles.length === 0) newRoles.push('tenant');

    const actionLabel = isLandlord ? 'Revoke Landlord Role' : 'Grant Landlord Role';

    setConfirmModal({
      isOpen: true,
      title: `${actionLabel}`,
      message: `Are you sure you want to ${
        isLandlord
          ? `revoke landlord privileges from ${targetUser.name}?`
          : `grant ${targetUser.name} landlord privileges? They will be able to post listings.`
      }`,
      onConfirm: async () => {
        try {
          await apiFetch(`/admin/users/${targetUser._id}/role`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: newRoles }),
          });
          showNotification(
            `Updated roles for ${targetUser.email}: [${newRoles.join(', ')}]`
          );
          fetchUsers();
          fetchMetrics();
        } catch (err) {
          alert(err.message || 'Failed to update user role');
        }
      },
    });
  };

  // Handle Property Availability Toggle
  const handleTogglePropertyAvailability = async (property) => {
    try {
      await apiFetch(`/admin/properties/${property._id}/availability`, {
        method: 'PATCH',
      });
      showNotification(`Availability updated for "${property.title}"`);
      fetchProperties();
      fetchMetrics();
    } catch (err) {
      alert(err.message || 'Failed to update availability');
    }
  };

  // Handle Property Delete
  const handleDeleteProperty = (property) => {
    setConfirmModal({
      isOpen: true,
      title: 'Remove Listing',
      message: `Are you sure you want to permanently delete listing "${property.title}"? This cannot be undone.`,
      onConfirm: async () => {
        try {
          await apiFetch(`/admin/properties/${property._id}`, {
            method: 'DELETE',
          });
          showNotification(`Listing "${property.title}" deleted.`);
          fetchProperties();
          fetchMetrics();
        } catch (err) {
          alert(err.message || 'Failed to delete listing');
        }
      },
    });
  };

  // Handle Report Status Update
  const handleUpdateReportStatus = async (reportId, nextStatus) => {
    try {
      await apiFetch(`/admin/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      showNotification(`Report marked as ${nextStatus}.`);
      fetchReports();
      fetchMetrics();
    } catch (err) {
      alert(err.message || 'Failed to update report');
    }
  };

  return (
    <div className="admin-container">
      <BackToListings label={t('Back to Site')} to="/" style={{ marginBottom: '16px' }} />
      {/* Top Banner / Header */}
      <header className="admin-header">
        <div className="admin-title-group">
          <div className="admin-badge-icon">
            <LuShieldCheck size={28} />
          </div>
          <div>
            <h1>{t('Admin Console & Activity Monitor')}</h1>
            <p>
              {t('Manage user activity, platform listings, and security moderation')}
            </p>
          </div>
        </div>

        <div className="admin-header-actions">
          <span className="admin-user-pill">
            <span className="admin-pulse-dot" />
            {t('Logged in as')}: <strong>{adminUser?.name || adminUser?.email || 'System Administrator'}</strong>
          </span>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => {
              setIsPasswordModalOpen(true);
              setPwCurrent('');
              setPwNew('');
              setPwConfirm('');
              setPwError('');
            }}
            title={t('Change Admin Password')}
          >
            <LuKey size={16} />
            <span>{t('Change Password')}</span>
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={refreshAllData}
            disabled={loading}
            title={t('Refresh Data')}
          >
            <LuRefreshCw size={16} className={loading ? 'spin-anim' : ''} />
            <span>{loading ? t('Loading...') : t('Refresh')}</span>
          </button>
        </div>
      </header>

      {/* Action Notification Toast */}
      {actionMessage && (
        <div className="admin-toast success">
          <LuCircleCheck size={18} />
          <span>{actionMessage}</span>
        </div>
      )}

      {error && (
        <div className="admin-toast error">
          <LuShieldAlert size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <section className="admin-metrics-grid">
        <div className="admin-metric-card">
          <div className="metric-icon-wrap user-icon">
            <LuUsers size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">{t('Total Registered Users')}</span>
            <span className="metric-value">{metrics?.users?.total ?? '—'}</span>
            <span className="metric-subtext">
              {metrics?.users?.active ?? 0} {t('Active')} •{' '}
              <span className="text-danger">
                {metrics?.users?.suspended ?? 0} {t('Suspended')}
              </span>
            </span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-wrap landlord-icon">
            <LuActivity size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">{t('Active Landlords')}</span>
            <span className="metric-value">{metrics?.users?.landlords ?? '—'}</span>
            <span className="metric-subtext">
              {t('Users with active listings')}
            </span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-wrap prop-icon">
            <LuHouse size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">{t('Total Listings')}</span>
            <span className="metric-value">{metrics?.properties?.total ?? '—'}</span>
            <span className="metric-subtext">
              {metrics?.properties?.available ?? 0} {t('Available')} •{' '}
              {metrics?.properties?.unavailable ?? 0} {t('Unavailable')}
            </span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-wrap verification-icon">
            <LuShieldCheck size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">{t('ID Verifications')}</span>
            <span className="metric-value">{metrics?.verifications?.pending ?? 0}</span>
            <span className="metric-subtext">
              {metrics?.verifications?.pending > 0 ? (
                <span className="text-danger font-medium">
                  {metrics.verifications.pending} {t('Pending review')}
                </span>
              ) : (
                <span>{t('All caught up')}</span>
              )}
            </span>
          </div>
        </div>

        <div className="admin-metric-card">
          <div className="metric-icon-wrap report-icon">
            <LuShieldAlert size={24} />
          </div>
          <div className="metric-details">
            <span className="metric-label">{t('Scam & Fraud Reports')}</span>
            <span className="metric-value">{metrics?.reports?.total ?? 0}</span>
            <span className="metric-subtext">
              {metrics?.reports?.pending ?? 0} {t('Pending resolution')}
            </span>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <LuActivity size={18} />
          <span>{t('Activity Feed')}</span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <LuUsers size={18} />
          <span>{t('User Activity & Accounts')}</span>
          <span className="tab-pill">{usersList.length}</span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === 'verifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('verifications')}
        >
          <LuShieldCheck size={18} />
          <span>{t('ID Verifications')}</span>
          {metrics?.verifications?.pending > 0 && (
            <span className="tab-pill alert-pill">
              {metrics.verifications.pending}
            </span>
          )}
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === 'properties' ? 'active' : ''}`}
          onClick={() => setActiveTab('properties')}
        >
          <LuHouse size={18} />
          <span>{t('Listings Moderation')}</span>
          <span className="tab-pill">{propertiesList.length}</span>
        </button>

        <button
          type="button"
          className={`admin-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <LuShieldAlert size={18} />
          <span>{t('Scam Reports Queue')}</span>
          {metrics?.reports?.pending > 0 && (
            <span className="tab-pill alert-pill">
              {metrics.reports.pending}
            </span>
          )}
        </button>
      </nav>

      {/* Tab 1: Activity Overview Feed */}
      {activeTab === 'overview' && (
        <div className="admin-tab-content">
          <div className="admin-two-col">
            {/* Recent Registrations */}
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h3>{t('Recent User Registrations')}</h3>
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => setActiveTab('users')}
                >
                  {t('View All Users')} &rarr;
                </button>
              </div>

              {metrics?.recentUsers && metrics.recentUsers.length > 0 ? (
                <div className="admin-activity-list">
                  {metrics.recentUsers.map((u) => (
                    <div key={u._id} className="activity-item">
                      <div className="activity-avatar">
                        {u.avatar ? (
                          <img src={u.avatar} alt={u.name} />
                        ) : (
                          <span className="avatar-letter">
                            {u.name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                        )}
                      </div>
                      <div className="activity-info">
                        <strong>{u.name}</strong>
                        <span className="activity-meta">
                          {u.email} • {u.phone || 'No phone'}
                        </span>
                      </div>
                      <div className="activity-badge-group">
                        <span
                          className={`status-pill ${
                            u.isActive !== false ? 'active' : 'suspended'
                          }`}
                        >
                          {u.isActive !== false ? t('Active') : t('Suspended')}
                        </span>
                        <span className="activity-date">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="admin-empty-text">{t('No recent signups.')}</p>
              )}
            </div>

            {/* Recent Listings */}
            <div className="admin-panel">
              <div className="admin-panel-header">
                <h3>{t('Recent Listings Added')}</h3>
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => setActiveTab('properties')}
                >
                  {t('View All Listings')} &rarr;
                </button>
              </div>

              {metrics?.recentProperties && metrics.recentProperties.length > 0 ? (
                <div className="admin-activity-list">
                  {metrics.recentProperties.map((p) => {
                    const rawImg = p.images?.[0] || p.image || '';
                    const imgUrl =
                      normalizeImageUrl(rawImg) ||
                      getPropertyPlaceholder(p.category, p.title);
                    return (
                      <div key={p._id} className="activity-item">
                        <div className="activity-thumb">
                          <img src={imgUrl} alt={p.title} loading="lazy" decoding="async" />
                        </div>
                        <div className="activity-info">
                          <strong>{p.title}</strong>
                          <span className="activity-meta">
                            {getLocationLabel(p.location, 'en')} • {Number(p.price).toLocaleString()} ETB/mo
                          </span>
                          <span className="activity-owner">
                            Owner: {p.owner?.name || 'Unknown'} ({p.owner?.email})
                          </span>
                        </div>
                        <Link
                          to={`/property/${p._id}`}
                          state={{ from: '/admin/dashboard' }}
                          className="admin-icon-btn"
                          title="View Listing Details"
                        >
                          <LuEye size={18} />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="admin-empty-text">{t('No recent listings.')}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: User Activity & Management */}
      {activeTab === 'users' && (
        <div className="admin-tab-content">
          <div className="admin-filter-bar">
            <div className="admin-search-box">
              <LuSearch size={18} />
              <input
                type="text"
                placeholder={t('Search users by name, email, or phone...')}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            <div className="admin-filter-group">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="admin-select"
              >
                <option value="all">{t('All Roles')}</option>
                <option value="tenant">{t('Tenants')}</option>
                <option value="landlord">{t('Landlords')}</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="admin-select"
              >
                <option value="all">{t('All Statuses')}</option>
                <option value="active">{t('Active Accounts')}</option>
                <option value="suspended">{t('Suspended Accounts')}</option>
              </select>
            </div>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('User')}</th>
                  <th>{t('Contact')}</th>
                  <th>{t('Roles')}</th>
                  <th>{t('Listings')}</th>
                  <th>{t('Joined Date')}</th>
                  <th>{t('Status')}</th>
                  <th className="text-right">{t('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length > 0 ? (
                  usersList.map((u) => {
                    const roles = Array.isArray(u.role)
                      ? u.role
                      : [u.role || 'tenant'];
                    const isTargetLandlord = roles.includes('landlord');
                    const isActive = u.isActive !== false;
                    const isSelf = String(u._id) === String(adminUser?._id);

                    return (
                      <tr key={u._id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar-sm">
                              {u.avatar ? (
                                <img src={u.avatar} alt={u.name} />
                              ) : (
                                <span>{u.name?.charAt(0)?.toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <strong className="user-name">{u.name}</strong>
                              {isSelf && (
                                <span className="you-pill">({t('You')})</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="contact-cell">
                            <span className="contact-line">
                              <LuMail size={14} /> {u.email}
                            </span>
                            <span className="contact-line">
                              <LuPhone size={14} />{' '}
                              {u.phone || <em className="muted">{t('No phone')}</em>}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="role-pills">
                            {roles.map((r) => (
                              <span
                                key={r}
                                className={`role-pill ${
                                  r === 'admin'
                                    ? 'admin'
                                    : r === 'landlord'
                                    ? 'landlord'
                                    : 'tenant'
                                }`}
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className="listings-count-badge">
                            {u.listingsCount || 0} {t('listings')}
                          </span>
                        </td>
                        <td>
                          <span className="date-cell">
                            <LuCalendar size={14} />{' '}
                            {new Date(u.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${
                              isActive ? 'active' : 'suspended'
                            }`}
                          >
                            {isActive ? t('Active') : t('Suspended')}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="actions-cell">
                            {/* Suspend / Reactivate button */}
                            {!isSelf && (
                              <button
                                type="button"
                                className={`admin-action-btn ${
                                  isActive ? 'btn-danger' : 'btn-success'
                                }`}
                                onClick={() => handleToggleUserStatus(u)}
                                title={isActive ? t('Suspend User') : t('Reactivate User')}
                              >
                                {isActive ? (
                                  <>
                                    <LuBan size={15} />
                                    <span>{t('Suspend')}</span>
                                  </>
                                ) : (
                                  <>
                                    <LuCircleCheck size={15} />
                                    <span>{t('Reactivate')}</span>
                                  </>
                                )}
                              </button>
                            )}

                            {/* Toggle Landlord role */}
                            {!isSelf && (
                              <button
                                type="button"
                                className="admin-action-btn btn-subtle"
                                onClick={() => handleToggleLandlordRole(u)}
                                title={
                                  isTargetLandlord
                                    ? t('Revoke Landlord Privileges')
                                    : t('Promote to Landlord')
                                }
                              >
                                <LuShieldCheck size={15} />
                                <span>
                                  {isTargetLandlord
                                    ? t('Revoke Landlord')
                                    : t('Make Landlord')}
                                </span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="admin-empty-cell">
                      {t('No users found matching your search or filters.')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Listings Moderation */}
      {activeTab === 'properties' && (
        <div className="admin-tab-content">
          <div className="admin-filter-bar">
            <div className="admin-search-box">
              <LuSearch size={18} />
              <input
                type="text"
                placeholder={t('Search listings by title or location...')}
                value={propSearch}
                onChange={(e) => setPropSearch(e.target.value)}
              />
            </div>

            <div className="admin-filter-group">
              <select
                value={propAvailabilityFilter}
                onChange={(e) => setPropAvailabilityFilter(e.target.value)}
                className="admin-select"
              >
                <option value="all">{t('All Listings')}</option>
                <option value="available">{t('Available Only')}</option>
                <option value="unavailable">{t('Unavailable Only')}</option>
              </select>
            </div>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('Property')}</th>
                  <th>{t('Location & Price')}</th>
                  <th>{t('Owner / Landlord')}</th>
                  <th>{t('Status')}</th>
                  <th>{t('Created')}</th>
                  <th className="text-right">{t('Moderation Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {propertiesList.length > 0 ? (
                  propertiesList.map((p) => {
                    const rawImg = p.images?.[0] || p.image || '';
                    const imgUrl =
                      normalizeImageUrl(rawImg) ||
                      getPropertyPlaceholder(p.category, p.title);
                    const isAvailable = p.isAvailable !== false;

                    return (
                      <tr key={p._id}>
                        <td>
                          <div className="property-cell">
                            <img
                              src={imgUrl}
                              alt={p.title}
                              className="property-thumb"
                              loading="lazy"
                              decoding="async"
                            />
                            <div>
                              <strong className="prop-title">{p.title}</strong>
                              <Link
                                to={`/property/${p._id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="view-external-link"
                              >
                                {t('View Details')} <LuExternalLink size={12} />
                              </Link>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="price-location-cell">
                            <span className="prop-loc">{getLocationLabel(p.location, 'en')}</span>
                            <strong className="prop-price">
                              {Number(p.price).toLocaleString()} ETB
                              <small>/mo</small>
                            </strong>
                          </div>
                        </td>
                        <td>
                          <div className="owner-cell">
                            <strong>{p.owner?.name || 'Unknown'}</strong>
                            <span className="owner-meta">
                              {p.owner?.email}
                            </span>
                            {p.owner?.phone && (
                              <span className="owner-phone">
                                <LuPhone size={12} /> {p.owner.phone}
                              </span>
                            )}
                            {p.owner?.isActive === false && (
                              <span className="status-pill suspended-mini">
                                {t('Owner Suspended')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${
                              isAvailable ? 'available' : 'unavailable'
                            }`}
                          >
                            {isAvailable ? t('Available') : t('Unavailable')}
                          </span>
                        </td>
                        <td>
                          <span className="date-cell">
                            {new Date(p.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="actions-cell">
                            <button
                              type="button"
                              className="admin-action-btn btn-subtle"
                              onClick={() => handleTogglePropertyAvailability(p)}
                              title="Toggle Availability"
                            >
                              <span>
                                {isAvailable
                                  ? t('Set Unavailable')
                                  : t('Set Available')}
                              </span>
                            </button>
                            <button
                              type="button"
                              className="admin-action-btn btn-danger"
                              onClick={() => handleDeleteProperty(p)}
                              title={t('Delete Listing')}
                            >
                              <LuTrash2 size={15} />
                              <span>{t('Delete')}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : loading ? (
                  <tr>
                    <td colSpan="6" className="admin-empty-cell">
                      {t('Loading listings...')}
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan="6" className="admin-empty-cell">
                      {t('No listings found.')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Scam Reports Moderation Queue */}
      {activeTab === 'reports' && (
        <div className="admin-tab-content">
          <div className="admin-filter-bar">
            <div className="admin-filter-group">
              <select
                value={reportStatusFilter}
                onChange={(e) => setReportStatusFilter(e.target.value)}
                className="admin-select"
              >
                <option value="all">{t('All Report Statuses')}</option>
                <option value="pending">{t('Pending Only')}</option>
                <option value="investigating">{t('Under Investigation')}</option>
                <option value="resolved">{t('Resolved')}</option>
                <option value="dismissed">{t('Dismissed')}</option>
              </select>
            </div>
          </div>

          {reportsList.length > 0 ? (
            <div className="admin-reports-grid">
              {reportsList.map((rep) => (
                <div key={rep._id} className="admin-report-card">
                  <div className="report-card-header">
                    <span className={`status-pill report-${rep.status}`}>
                      {rep.status?.toUpperCase()}
                    </span>
                    <span className="report-date">
                      {new Date(rep.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="report-card-body">
                    <h4 className="report-reason">
                      <LuShieldAlert size={18} /> {rep.reason?.replace(/_/g, ' ')}
                    </h4>
                    <p className="report-desc">{rep.description}</p>

                    <div className="report-meta-box">
                      <div>
                        <strong>{t('Reporter')}:</strong>{' '}
                        {rep.reporter?.name} ({rep.reporter?.email})
                      </div>
                      {rep.property && (
                        <div>
                          <strong>{t('Listing')}:</strong>{' '}
                          <Link
                            to={`/property/${rep.property._id}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {rep.property.title}
                          </Link>{' '}
                          ({getLocationLabel(rep.property.location, 'en')})
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="report-card-footer">
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm btn-success"
                      onClick={() =>
                        handleUpdateReportStatus(rep._id, 'resolved')
                      }
                    >
                      {t('Mark Resolved')}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm btn-subtle"
                      onClick={() =>
                        handleUpdateReportStatus(rep._id, 'dismissed')
                      }
                    >
                      {t('Dismiss')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-card">
              <div className="empty-icon-shield">
                <LuShieldCheck size={48} />
              </div>
              <h3>{t('Scam Reports Queue is Clear')}</h3>
              <p>
                {t(
                  'No scam or fraudulent listings have been reported at this time. When users submit scam reports via the upcoming report button, they will appear here for review and immediate takedown.'
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: ID Verifications Moderation */}
      {activeTab === 'verifications' && (
        <div className="admin-tab-content">
          <div className="admin-filter-bar">
            <div className="admin-filter-group">
              <label className="admin-filter-label">{t('Verification Status')}:</label>
              <select
                value={verificationFilter}
                onChange={(e) => setVerificationFilter(e.target.value)}
                className="admin-select"
              >
                <option value="pending">{t('Pending Review')} ({metrics?.verifications?.pending ?? 0})</option>
                <option value="approved">{t('Approved Verifications')}</option>
                <option value="rejected">{t('Declined Requests')}</option>
                <option value="all">{t('All Submissions')}</option>
              </select>
            </div>
          </div>

          {verificationsList.length > 0 ? (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t('Applicant')}</th>
                    <th>{t('Contact')}</th>
                    <th>{t('Document Type')}</th>
                    <th>{t('Document File')}</th>
                    <th>{t('Submitted')}</th>
                    <th>{t('Status')}</th>
                    <th className="text-right">{t('Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {verificationsList.map((item) => {
                    const v = item.verification || {};
                    const isPending = v.status === 'pending';
                    const isApproved = v.status === 'approved' || item.isIdentityVerified;
                    const isRejected = v.status === 'rejected';

                    const docLabel =
                      v.documentType === 'kebele_id'
                        ? t('Kebele ID')
                        : v.documentType === 'passport'
                        ? t('Passport / National ID')
                        : v.documentType === 'ownership_deed'
                        ? t('Title Deed / Agreement')
                        : v.documentType || t('Document');

                    return (
                      <tr key={item._id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar-sm">
                              {item.avatar ? (
                                <img src={item.avatar} alt={item.name} />
                              ) : (
                                <span>{item.name?.charAt(0)?.toUpperCase()}</span>
                              )}
                            </div>
                            <div>
                              <strong className="user-name">
                                <Link
                                  to={`/user/${item._id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="admin-table-link"
                                  title={t('View Public Profile')}
                                >
                                  {item.name}
                                </Link>
                              </strong>
                              {item.isIdentityVerified && (
                                <span className="verified-badge-pill" title={t('Identity Verified')}>
                                  🛡️ {t('Verified')}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="contact-cell">
                            <span className="contact-line">
                              <LuMail size={14} /> {item.email}
                            </span>
                            <span className="contact-line">
                              <LuPhone size={14} />{' '}
                              {item.phone || <em className="muted">{t('No phone')}</em>}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="doc-type-pill">{docLabel}</span>
                        </td>
                        <td>
                          {v.documentUrl ? (
                            <button
                              type="button"
                              className="admin-btn admin-btn-sm admin-btn-secondary"
                              onClick={() => setPreviewDocUrl(v.documentUrl)}
                              title={t('Inspect Document')}
                            >
                              <LuExternalLink size={14} />
                              <span>{t('View File')}</span>
                            </button>
                          ) : (
                            <span className="muted">{t('No file uploaded')}</span>
                          )}
                        </td>
                        <td>
                          <span className="date-cell">
                            {v.submittedAt
                              ? new Date(v.submittedAt).toLocaleDateString()
                              : '—'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-pill ${
                              isApproved
                                ? 'status-active'
                                : isPending
                                ? 'status-pending'
                                : 'status-suspended'
                            }`}
                          >
                            {isApproved
                              ? `🛡️ ${t('Approved')}`
                              : isPending
                              ? `⏳ ${t('Pending')}`
                              : `❌ ${t('Declined')}`}
                          </span>
                          {v.adminFeedback && (
                            <div className="admin-verification-feedback" title={v.adminFeedback}>
                              <em>{v.adminFeedback}</em>
                            </div>
                          )}
                        </td>
                        <td className="text-right">
                          <div className="table-actions">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn-sm btn-success"
                                  onClick={() => handleReviewVerification(item._id, 'approved')}
                                  title={t('Approve document and verify host')}
                                >
                                  <LuShieldCheck size={14} />
                                  <span>{t('Approve')}</span>
                                </button>
                                <button
                                  type="button"
                                  className="admin-btn admin-btn-sm btn-danger"
                                  onClick={() =>
                                    setVerifyModal({
                                      isOpen: true,
                                      user: item,
                                      action: 'rejected',
                                      feedback: '',
                                    })
                                  }
                                  title={t('Decline document with feedback')}
                                >
                                  <LuBan size={14} />
                                  <span>{t('Decline')}</span>
                                </button>
                              </>
                            )}
                            {isApproved && (
                              <button
                                type="button"
                                className="admin-btn admin-btn-sm btn-danger"
                                onClick={() =>
                                  setVerifyModal({
                                    isOpen: true,
                                    user: item,
                                    action: 'rejected',
                                    feedback: '',
                                  })
                                }
                                title={t('Revoke verified status')}
                              >
                                {t('Revoke')}
                              </button>
                            )}
                            {isRejected && (
                              <button
                                type="button"
                                className="admin-btn admin-btn-sm btn-success"
                                onClick={() => handleReviewVerification(item._id, 'approved')}
                                title={t('Re-approve document')}
                              >
                                {t('Re-approve')}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty-card">
              <div className="empty-icon-shield">
                <LuShieldCheck size={48} />
              </div>
              <h3>{t('No verification submissions found')}</h3>
              <p>
                {verificationFilter === 'pending'
                  ? t('Great job! All landlord verification applications have been reviewed.')
                  : t('No verification requests match the selected status filter.')}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Verification Review / Reject Feedback Modal */}
      {verifyModal.isOpen && (
        <Modal
          isOpen={verifyModal.isOpen}
          onClose={() =>
            setVerifyModal({
              isOpen: false,
              user: null,
              action: 'approved',
              feedback: '',
            })
          }
          title={
            verifyModal.action === 'approved'
              ? t('Approve Verification')
              : t('Decline Verification Request')
          }
        >
          <div className="admin-confirm-content">
            <p>
              {t('You are declining the verification request for')}{' '}
              <strong>{verifyModal.user?.name}</strong> ({verifyModal.user?.email}).
            </p>
            <div className="admin-form-group" style={{ marginTop: '14px' }}>
              <label>{t('Feedback / Reason for User (Optional)')}:</label>
              <textarea
                rows={3}
                className="admin-textarea"
                placeholder={t(
                  'e.g. Photo of Kebele ID is blurry, document expired, please re-upload a clear copy...'
                )}
                value={verifyModal.feedback}
                onChange={(e) =>
                  setVerifyModal({ ...verifyModal, feedback: e.target.value })
                }
              />
            </div>
            <div className="admin-confirm-actions">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() =>
                  setVerifyModal({
                    isOpen: false,
                    user: null,
                    action: 'approved',
                    feedback: '',
                  })
                }
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="admin-btn btn-danger"
                onClick={() =>
                  handleReviewVerification(
                    verifyModal.user?._id,
                    verifyModal.action,
                    verifyModal.feedback
                  )
                }
              >
                {t('Confirm Decline')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Document File Preview Modal */}
      {previewDocUrl && (
        <Modal
          isOpen={Boolean(previewDocUrl)}
          onClose={() => setPreviewDocUrl(null)}
          title={t('Verification Document Preview')}
        >
          <div className="admin-doc-preview-wrap">
            {previewDocUrl.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={previewDocUrl}
                title="Document PDF"
                className="admin-doc-iframe"
              />
            ) : (
              <img
                src={previewDocUrl}
                alt="Document Preview"
                className="admin-doc-preview-img"
              />
            )}
            <div className="admin-doc-preview-actions">
              <a
                href={previewDocUrl}
                target="_blank"
                rel="noreferrer"
                className="admin-btn admin-btn-secondary"
              >
                <LuExternalLink size={15} />
                <span>{t('Open Full Size in New Tab')}</span>
              </a>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => setPreviewDocUrl(null)}
              >
                {t('Close')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <Modal
          isOpen={confirmModal.isOpen}
          onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
          title={confirmModal.title}
        >
          <div className="admin-confirm-content">
            <p>{confirmModal.message}</p>
            <div className="admin-confirm-actions">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() =>
                  setConfirmModal({ ...confirmModal, isOpen: false })
                }
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="admin-btn btn-danger"
                onClick={() => {
                  const cb = confirmModal.onConfirm;
                  setConfirmModal({ ...confirmModal, isOpen: false });
                  if (cb) cb();
                }}
              >
                {t('Confirm')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Change Admin Password Modal */}
      {isPasswordModalOpen && (
        <Modal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          title={t('Change Admin Password')}
        >
          <form onSubmit={handleUpdatePassword} className="admin-pw-modal-form">
            <p className="admin-pw-modal-hint">
              {t(
                'Initial default mock password is "adminpassword123". Enter your current password below to set a new password.'
              )}
            </p>

            {pwError && <div className="admin-login-error">{pwError}</div>}

            <div className="admin-form-group">
              <label>{t('Current Password')}</label>
              <div className="admin-input-wrap">
                <LuLock size={16} className="admin-input-icon" />
                <input
                  type={pwShowCurrent ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-pw-toggle"
                  onClick={() => setPwShowCurrent(!pwShowCurrent)}
                  tabIndex="-1"
                >
                  {pwShowCurrent ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                </button>
              </div>
            </div>

            <div className="admin-form-group">
              <label>{t('New Password')}</label>
              <div className="admin-input-wrap">
                <LuLock size={16} className="admin-input-icon" />
                <input
                  type={pwShowNew ? 'text' : 'password'}
                  placeholder={t('At least 6 characters')}
                  value={pwNew}
                  onChange={(e) => setPwNew(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-pw-toggle"
                  onClick={() => setPwShowNew(!pwShowNew)}
                  tabIndex="-1"
                >
                  {pwShowNew ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                </button>
              </div>
            </div>

            <div className="admin-form-group">
              <label>{t('Confirm New Password')}</label>
              <div className="admin-input-wrap">
                <LuLock size={16} className="admin-input-icon" />
                <input
                  type={pwShowNew ? 'text' : 'password'}
                  placeholder={t('Repeat new password')}
                  value={pwConfirm}
                  onChange={(e) => setPwConfirm(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="admin-confirm-actions" style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setIsPasswordModalOpen(false)}
              >
                {t('Cancel')}
              </button>
              <button
                type="submit"
                className="admin-btn btn-success"
                disabled={pwLoading}
              >
                {pwLoading ? t('Updating...') : t('Save New Password')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

