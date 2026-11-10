import { NavLink } from 'react-router-dom';
import {
  LuLanguages,
  LuMoonStar,
  LuSun,
  LuUser,
  LuChevronDown,
  LuBookmark,
  LuSettings,
  LuLogOut,
  LuHouse,
  LuMessageSquare,
} from 'react-icons/lu';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import './Navbar.css';

function Navbar({ user, logoutUser, darkMode, setDarkMode, isAdminPortal = false }) {
  const navLinkClass = ({ isActive }) =>
    `nav-link${isActive ? ' active' : ''}`;
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const profileRef = useRef(null);
  const { language, setLanguage, t } = useI18n();
  const { token } = useAuth();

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

    const handleReadEvent = () => {
      fetchUnreadCount();
    };
    window.addEventListener('chatMessagesRead', handleReadEvent);
    window.addEventListener('notificationsUpdated', handleReadEvent);

    return () => {
      isMounted = false;
      clearInterval(timer);
      window.removeEventListener('chatMessagesRead', handleReadEvent);
      window.removeEventListener('notificationsUpdated', handleReadEvent);
    };
  }, [token, user, isAdminPortal]);

  useEffect(() => {
    if (!isProfileOpen) return undefined;
    const handleClick = (event) => {
      if (!profileRef.current) return;
      if (!profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [isProfileOpen]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleClick = (event) => {
      const target = event.target;
      if (target?.closest?.('.navbar-menu')) return;
      if (target?.closest?.('.navbar-toggle')) return;
      setIsMenuOpen(false);
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [isMenuOpen]);

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={t('Toggle navigation')}
          aria-expanded={isMenuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <NavLink
          to={isAdminPortal ? '/admin-portal' : '/'}
          className="navbar-brand"
          aria-label="AderaLink"
        >
          <img
            src="/aderalink_long.png"
            alt="AderaLink"
            className="navbar-logo"
          />
          {isAdminPortal && (
            <span className="navbar-admin-badge">{t('Admin Portal')}</span>
          )}
        </NavLink>

        <div className="navbar-links">
          {isAdminPortal ? (
            <>
              <NavLink to="/admin-portal" className={navLinkClass}>
                {t('Dashboard')}
              </NavLink>
              {localStorage.getItem('adminToken') && (
                <button
                  type="button"
                  className="nav-link"
                  onClick={() => {
                    localStorage.removeItem('adminToken');
                    localStorage.removeItem('adminUser');
                    window.location.href = '/admin-portal/login';
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {t('Logout')}
                </button>
              )}
            </>
          ) : (
            <>
              <NavLink to="/" end className={navLinkClass}>
                {t('Home')}
              </NavLink>

              {!user && (
                <NavLink to="/login" className={navLinkClass}>
                  {t('Login')}
                </NavLink>
              )}

              <div className="navbar-utilities">
                {!user && (
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="theme-toggle"
                    aria-label={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
                    title={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
                  >
                    {darkMode ? <LuSun size={19} /> : <LuMoonStar size={19} />}
                  </button>
                )}

                <button
                  type="button"
                  className="theme-toggle language-toggle"
                  onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
                  aria-label={language === 'am' ? t('English') : t('Amharic')}
                  title={language === 'am' ? t('English') : t('Amharic')}
                >
                  <LuLanguages size={15} />
                  <span>{language === 'am' ? 'EN' : 'አማ'}</span>
                </button>
              </div>

              {user && (
                <div className="nav-profile-menu" ref={profileRef}>
                  <button
                    type="button"
                    className={`nav-profile${isProfileOpen ? ' is-active' : ''}`}
                    onClick={() => setIsProfileOpen((open) => !open)}
                    aria-haspopup="menu"
                    aria-expanded={isProfileOpen}
                    title={user.name || t('Profile')}
                  >
                    <div className="nav-profile-avatar-wrap">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt=""
                          className="nav-profile-avatar"
                        />
                      ) : (
                        <span className="nav-profile-avatar-fallback">
                          <LuUser size={15} />
                        </span>
                      )}
                      {unreadChatCount > 0 && (
                        <span
                          className="nav-profile-unread-dot"
                          title={`${unreadChatCount} ${t('Messages')}`}
                        />
                      )}
                    </div>
                    <span className="nav-profile-name">
                      {user.name ? user.name.split(' ')[0] : t('Profile')}
                    </span>
                    <LuChevronDown
                      size={13}
                      className={`nav-profile-chevron${isProfileOpen ? ' is-open' : ''}`}
                    />
                  </button>
                  {isProfileOpen && (
                    <div className="nav-profile-dropdown" role="menu">
                      <div className="nav-profile-dropdown-header">
                        <strong className="nav-profile-dropdown-name">{user.name}</strong>
                        {user.email && (
                          <span className="nav-profile-dropdown-email">{user.email}</span>
                        )}
                      </div>

                      <div className="nav-profile-dropdown-divider" />

                      <NavLink
                        to="/dashboard"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuHouse size={16} />
                        <span>{t('My Properties')}</span>
                      </NavLink>

                      <NavLink
                        to="/messages"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuMessageSquare size={16} />
                        <span>{t('Messages')}</span>
                        {unreadChatCount > 0 && (
                          <span className="navbar-dropdown-badge">
                            {unreadChatCount > 99 ? '99+' : unreadChatCount}
                          </span>
                        )}
                      </NavLink>

                      <NavLink
                        to="/bookmarks"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuBookmark size={16} />
                        <span>{t('Bookmarks')}</span>
                      </NavLink>

                      <NavLink
                        to={`/user/${user._id || user.id}`}
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuUser size={16} />
                        <span>{t('Public Profile')}</span>
                      </NavLink>

                      <NavLink
                        to="/settings"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuSettings size={16} />
                        <span>{t('Edit Profile')}</span>
                      </NavLink>

                      <div className="nav-profile-dropdown-divider" />

                      <button
                        type="button"
                        className="nav-dropdown-item nav-dropdown-theme-btn"
                        onClick={() => setDarkMode(!darkMode)}
                        title={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
                      >
                        {darkMode ? <LuSun size={16} /> : <LuMoonStar size={16} />}
                        <span>{darkMode ? t('Switch to light mode') : t('Switch to dark mode')}</span>
                      </button>

                      <div className="nav-profile-dropdown-divider" />

                      <button
                        type="button"
                        className="nav-dropdown-item nav-dropdown-logout"
                        onClick={() => {
                          setIsProfileOpen(false);
                          logoutUser();
                        }}
                      >
                        <LuLogOut size={16} />
                        <span>{t('Logout')}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="navbar-mobile-actions" />

        <div className={`navbar-menu ${isMenuOpen ? 'is-open' : ''}`}>
          {user && (
            <div className="nav-menu-profile">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="nav-menu-avatar"
                />
              ) : (
                <LuUser size={20} />
              )}
              <span>{user.name || t('Profile')}</span>
            </div>
          )}
          {isAdminPortal ? (
            <>
              <NavLink
                to="/admin-portal"
                className={navLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                {t('Dashboard')}
              </NavLink>
              {localStorage.getItem('adminToken') && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    localStorage.removeItem('adminToken');
                    localStorage.removeItem('adminUser');
                    window.location.href = '/admin-portal/login';
                  }}
                  className="nav-link"
                >
                  {t('Logout')}
                </button>
              )}
            </>
          ) : (
            <>
              <NavLink to="/" end className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                {t('Home')}
              </NavLink>
              {user && (
                <>
                  <NavLink to="/dashboard" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                    {t('My Properties')}
                  </NavLink>
                  <NavLink to="/bookmarks" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                    {t('Bookmarks')}
                  </NavLink>
                  <NavLink to="/messages" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                    <span>{t('Messages')}</span>
                    {unreadChatCount > 0 && (
                      <span className="navbar-chat-badge">
                        {unreadChatCount > 99 ? '99+' : unreadChatCount}
                      </span>
                    )}
                  </NavLink>
                  <NavLink to={`/user/${user._id || user.id}`} className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                    {t('Public Profile')}
                  </NavLink>
                  <NavLink to="/settings" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                    {t('Settings')}
                  </NavLink>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      logoutUser();
                    }}
                    className="nav-link"
                  >
                    {t('Logout')}
                  </button>
                </>
              )}
              {!user && (
                <NavLink to="/login" className={navLinkClass} onClick={() => setIsMenuOpen(false)}>
                  {t('Login')}
                </NavLink>
              )}
            </>
          )}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="theme-toggle"
            aria-label={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
            title={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
          >
            {darkMode ? <LuSun size={22.5} /> : <LuMoonStar size={22.5} />}
          </button>
          <button
            type="button"
            className="theme-toggle language-toggle"
            onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
            aria-label={language === 'am' ? t('English') : t('Amharic')}
            title={language === 'am' ? t('English') : t('Amharic')}
          >
            <LuLanguages size={18} />
            <span>{language === 'am' ? 'EN' : 'አማ'}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
