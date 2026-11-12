import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LuSearch,
  LuBookmark,
  LuPlus,
  LuMessageSquare,
  LuUser,
} from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { apiFetch } from '../api';
import './MobileBottomNav.css';

export default function MobileBottomNav() {
  const { user, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  const isAdminPortal =
    location.pathname.startsWith('/admin-portal') ||
    location.pathname.startsWith('/admin');

  // Fetch unread messages count
  useEffect(() => {
    if (!token || !user || isAdminPortal) {
      setUnreadChatCount(0);
      return undefined;
    }

    let isMounted = true;
    const fetchUnreadCount = async () => {
      try {
        const data = await apiFetch('/chat/unread-count', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (isMounted) {
          setUnreadChatCount(data.unreadCount || 0);
        }
      } catch {
        // ignore
      }
    };

    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 30000);

    const handleReadEvent = () => fetchUnreadCount();
    window.addEventListener('chatMessagesRead', handleReadEvent);
    window.addEventListener('notificationsUpdated', handleReadEvent);

    return () => {
      isMounted = false;
      clearInterval(timer);
      window.removeEventListener('chatMessagesRead', handleReadEvent);
      window.removeEventListener('notificationsUpdated', handleReadEvent);
    };
  }, [token, user, isAdminPortal]);

  // Don't render on admin portal
  if (isAdminPortal) return null;

  const isExploreActive =
    location.pathname === '/' || location.pathname === '/listings';

  const isProfileActive =
    location.pathname === '/dashboard' ||
    location.pathname === '/settings' ||
    location.pathname.startsWith('/user/') ||
    (!user && (location.pathname === '/login' || location.pathname === '/register'));

  const handleExploreClick = (e) => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate('/create-listing');
    } else {
      navigate('/login?redirect=/create-listing');
    }
  };

  return (
    <nav className="mobile-bottom-nav" aria-label={t('Mobile Navigation')}>
      <div className="mobile-bottom-nav-inner">
        {/* 1. Explore / Home */}
        <NavLink
          to="/"
          className={`mobile-nav-tab ${isExploreActive ? 'is-active' : ''}`}
          onClick={handleExploreClick}
        >
          <div className="mobile-nav-icon-wrap">
            <LuSearch size={21} />
          </div>
          <span className="mobile-nav-label">{t('Explore')}</span>
        </NavLink>

        {/* 2. Bookmarks / Saved */}
        <NavLink
          to="/bookmarks"
          className={({ isActive }) =>
            `mobile-nav-tab ${isActive ? 'is-active' : ''}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <LuBookmark size={21} />
          </div>
          <span className="mobile-nav-label">{t('Bookmarks')}</span>
        </NavLink>

        {/* 3. Center Elevated Add Property Button */}
        <button
          type="button"
          className={`mobile-nav-tab mobile-nav-add-tab ${
            location.pathname === '/create-listing' ? 'is-active' : ''
          }`}
          onClick={handleAddClick}
          aria-label={t('Add Property')}
        >
          <div className="mobile-nav-add-btn">
            <LuPlus size={22} className="mobile-nav-add-icon" />
          </div>
          <span className="mobile-nav-label">{t('Add')}</span>
        </button>

        {/* 4. Messages */}
        <NavLink
          to="/messages"
          className={({ isActive }) =>
            `mobile-nav-tab ${isActive ? 'is-active' : ''}`
          }
        >
          <div className="mobile-nav-icon-wrap">
            <LuMessageSquare size={21} />
            {unreadChatCount > 0 && (
              <span className="mobile-nav-badge">
                {unreadChatCount > 99 ? '99+' : unreadChatCount}
              </span>
            )}
          </div>
          <span className="mobile-nav-label">{t('Messages')}</span>
        </NavLink>

        {/* 5. Profile / Account */}
        <NavLink
          to={user ? '/dashboard' : '/login'}
          className={`mobile-nav-tab ${isProfileActive ? 'is-active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            {user && user.avatar ? (
              <img
                src={user.avatar}
                alt=""
                className="mobile-nav-avatar-img"
              />
            ) : (
              <LuUser size={21} />
            )}
          </div>
          <span className="mobile-nav-label">
            {user ? (user.name ? user.name.split(' ')[0] : t('Profile')) : t('Profile')}
          </span>
        </NavLink>
      </div>
    </nav>
  );
}
