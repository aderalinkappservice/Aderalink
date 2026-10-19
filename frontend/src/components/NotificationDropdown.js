import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LuBell,
  LuMessageSquare,
  LuShieldCheck,
  LuStar,
  LuCheckCheck,
} from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import './NotificationDropdown.css';

export default function NotificationDropdown() {
  const { user, token } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    if (!token || !user) return;
    try {
      const data = await apiFetch('/notifications/unread-count', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore
    }
  }, [token, user]);

  const fetchNotifications = useCallback(async () => {
    if (!token || !user) return;
    try {
      setLoading(true);
      const data = await apiFetch('/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(data || []);
      const count = (data || []).filter((n) => !n.isRead).length;
      setUnreadCount(count);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    fetchUnreadCount();
    // Poll unread count periodically
    const timer = setInterval(fetchUnreadCount, 30000);

    const handleUpdate = () => {
      fetchUnreadCount();
      if (isOpen) {
        fetchNotifications();
      }
    };
    window.addEventListener('notificationsUpdated', handleUpdate);
    window.addEventListener('chatMessagesRead', handleUpdate);

    return () => {
      clearInterval(timer);
      window.removeEventListener('notificationsUpdated', handleUpdate);
      window.removeEventListener('chatMessagesRead', handleUpdate);
    };
  }, [fetchUnreadCount, fetchNotifications, isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleItemClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await apiFetch(`/notifications/${notif._id}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch {
        // ignore
      }
    }
    setIsOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'new_message':
        return <LuMessageSquare className="notif-type-icon msg" />;
      case 'verification_status':
        return <LuShieldCheck className="notif-type-icon verified" />;
      case 'new_review':
        return <LuStar className="notif-type-icon review" />;
      default:
        return <LuBell className="notif-type-icon system" />;
    }
  };

  if (!user) return null;

  return (
    <div className="notif-dropdown-wrapper" ref={dropdownRef}>
      <button
        type="button"
        className={`notif-bell-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        title={t('Notifications')}
        aria-label={t('Notifications')}
      >
        <LuBell size={20} />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notif-popover">
          <div className="notif-popover-header">
            <h4>{t('Notifications')}</h4>
            {unreadCount > 0 && (
              <button
                type="button"
                className="mark-all-read-btn"
                onClick={handleMarkAllRead}
              >
                <LuCheckCheck size={14} />
                <span>{t('Mark all read')}</span>
              </button>
            )}
          </div>

          <div className="notif-popover-body">
            {loading ? (
              <div className="notif-loading">{t('Loading...')}</div>
            ) : notifications.length === 0 ? (
              <div className="notif-empty">
                <LuBell size={28} />
                <p>{t('No notifications yet')}</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`notif-item ${!notif.isRead ? 'unread' : ''}`}
                  onClick={() => handleItemClick(notif)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="notif-icon-wrap">{getIcon(notif.type)}</div>
                  <div className="notif-content">
                    <strong className="notif-title">{notif.title}</strong>
                    <p className="notif-message">{notif.message}</p>
                    <span className="notif-time">
                      {new Date(notif.createdAt).toLocaleDateString()} •{' '}
                      {new Date(notif.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {!notif.isRead && <span className="notif-unread-dot" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

