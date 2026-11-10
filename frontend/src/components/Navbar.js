import { Link, NavLink, useLocation } from 'react-router-dom';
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
  LuPlus,
  LuLandPlot,
  LuBuilding2,
  LuWrench,
  LuBriefcase,
  LuWarehouse,
  LuCar,
  LuLayoutGrid,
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
  const [isOtherOpen, setIsOtherOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  const profileRef = useRef(null);
  const otherMenuRef = useRef(null);
  const { language, setLanguage, t } = useI18n();
  const { token } = useAuth();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const categoryParam = searchParams.get('category');
  const currentCategory = categoryParam || (location.pathname === '/' ? 'all' : '');
  const isOtherActive = ['land', 'commercial', 'machinery', 'services'].includes(categoryParam);
  const showCategoryTabs = !isAdminPortal && !!user && location.pathname === '/';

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

  // Click outside for profile popup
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

  // Click outside for "Other" category dropdown
  useEffect(() => {
    if (!isOtherOpen) return undefined;
    const handleClick = (event) => {
      if (!otherMenuRef.current) return;
      if (!otherMenuRef.current.contains(event.target)) {
        setIsOtherOpen(false);
      }
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [isOtherOpen]);

  // Click outside for mobile menu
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

        {/* Brand Logo */}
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

        {/* Center Category Tabs (Hand-drawn: All | Homes | Cars | Other v) */}
        {showCategoryTabs && (
          <div className="navbar-category-tabs">
            <Link
              to="/"
              className={`nav-category-tab ${currentCategory === 'all' ? 'active' : ''}`}
            >
              {t('All')}
            </Link>
            <Link
              to="/?category=homes"
              className={`nav-category-tab ${currentCategory === 'homes' ? 'active' : ''}`}
            >
              {t('Homes')}
            </Link>
            <Link
              to="/?category=warehouses"
              className={`nav-category-tab ${
                currentCategory === 'warehouses' || currentCategory === 'warehouse'
                  ? 'active'
                  : ''
              }`}
            >
              {t('Warehouse')}
            </Link>
            <Link
              to="/?category=cars"
              className={`nav-category-tab ${currentCategory === 'cars' ? 'active' : ''}`}
            >
              {t('Cars')}
            </Link>

            <div className="nav-category-dropdown-wrap" ref={otherMenuRef}>
              <button
                type="button"
                className={`nav-category-tab nav-category-dropdown-btn ${
                  isOtherActive ? 'active' : ''
                } ${isOtherOpen ? 'is-open' : ''}`}
                onClick={() => setIsOtherOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={isOtherOpen}
              >
                <span>{t('Other')}</span>
                <LuChevronDown
                  size={14}
                  className={`nav-category-chevron ${isOtherOpen ? 'is-open' : ''}`}
                />
              </button>

              {isOtherOpen && (
                <div className="nav-profile-dropdown nav-category-dropdown-menu" role="menu">
                  <div className="nav-profile-dropdown-header">
                    <strong className="nav-profile-dropdown-name">
                      {t('Other Categories')}
                    </strong>
                    <span className="nav-profile-dropdown-email">
                      {t('Browse specialized listings')}
                    </span>
                  </div>

                  <div className="nav-profile-dropdown-divider" />

                  <Link
                    to="/?category=land"
                    className={`nav-dropdown-item ${
                      categoryParam === 'land' ? 'active' : ''
                    }`}
                    onClick={() => setIsOtherOpen(false)}
                  >
                    <LuLandPlot size={16} />
                    <span>{t('Land & Plots')}</span>
                  </Link>
                  <Link
                    to="/?category=commercial"
                    className={`nav-dropdown-item ${
                      categoryParam === 'commercial' ? 'active' : ''
                    }`}
                    onClick={() => setIsOtherOpen(false)}
                  >
                    <LuBuilding2 size={16} />
                    <span>{t('Commercial & Shops')}</span>
                  </Link>
                  <Link
                    to="/?category=machinery"
                    className={`nav-dropdown-item ${
                      categoryParam === 'machinery' ? 'active' : ''
                    }`}
                    onClick={() => setIsOtherOpen(false)}
                  >
                    <LuWrench size={16} />
                    <span>{t('Machinery & Equipment')}</span>
                  </Link>
                  <Link
                    to="/?category=services"
                    className={`nav-dropdown-item ${
                      categoryParam === 'services' ? 'active' : ''
                    }`}
                    onClick={() => setIsOtherOpen(false)}
                  >
                    <LuBriefcase size={16} />
                    <span>{t('Services & Others')}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Section: Divider | Language Toggle | User Avatar Dropdown */}
        <div className="navbar-right-utilities">
          {isAdminPortal ? (
            <div className="navbar-links">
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
            </div>
          ) : (
            <>
              {/* Vertical divider as shown in sketch */}
              <div className="navbar-vertical-divider" />

              {/* Language Switcher Button */}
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

              {/* User Profile Pill or Login */}
              {user ? (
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

                  {/* Profile Dropdown Popup */}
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
                          <span className="nav-dropdown-badge">
                            {unreadChatCount > 99 ? '99+' : unreadChatCount}
                          </span>
                        )}
                      </NavLink>

                      <NavLink
                        to="/properties/new"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuPlus size={16} />
                        <span>{t('Add Property')}</span>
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
                        <span>{t('Settings')}</span>
                      </NavLink>

                      <div className="nav-profile-dropdown-divider" />

                      <button
                        type="button"
                        className="nav-dropdown-item nav-dropdown-theme"
                        onClick={() => setDarkMode(!darkMode)}
                      >
                        {darkMode ? <LuSun size={16} /> : <LuMoonStar size={16} />}
                        <span>
                          {darkMode
                            ? t('Switch to Light Mode')
                            : t('Switch to Dark Mode')}
                        </span>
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
              ) : (
                <div className="nav-guest-actions">
                  <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="theme-toggle"
                    aria-label={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
                    title={darkMode ? t('Switch to light mode') : t('Switch to dark mode')}
                  >
                    {darkMode ? <LuSun size={18} /> : <LuMoonStar size={18} />}
                  </button>
                  <NavLink to="/login" className="nav-login-pill">
                    <LuUser size={15} />
                    <span>{t('Login')}</span>
                  </NavLink>
                </div>
              )}
            </>
          )}
        </div>

        {/* Mobile Navigation Drawer / Popup (Matching Desktop Profile Popup) */}
        <div className={`navbar-menu ${isMenuOpen ? 'is-open' : ''}`} role="menu">
          {user && (
            <div className="nav-profile-dropdown-header nav-menu-profile-header">
              <div className="nav-menu-user-row">
                <div className="nav-profile-avatar-wrap">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt=""
                      className="nav-profile-avatar"
                    />
                  ) : (
                    <span className="nav-profile-avatar-fallback">
                      <LuUser size={16} />
                    </span>
                  )}
                  {unreadChatCount > 0 && (
                    <span
                      className="nav-profile-unread-dot"
                      title={`${unreadChatCount} ${t('Messages')}`}
                    />
                  )}
                </div>
                <div className="nav-menu-user-meta">
                  <strong className="nav-profile-dropdown-name">{user.name}</strong>
                  {user.email && (
                    <span className="nav-profile-dropdown-email">{user.email}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Category Tabs in Mobile Drawer */}
          {showCategoryTabs && (
            <div className="nav-menu-categories">
              <div className="nav-profile-dropdown-divider" />
              <div className="nav-menu-section-header">
                <span className="nav-menu-section-title">{t('Browse Categories')}</span>
              </div>
              <Link
                to="/"
                className={`nav-dropdown-item ${currentCategory === 'all' ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuLayoutGrid size={16} />
                <span>{t('All')}</span>
              </Link>
              <Link
                to="/?category=homes"
                className={`nav-dropdown-item ${currentCategory === 'homes' ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuHouse size={16} />
                <span>{t('Homes')}</span>
              </Link>
              <Link
                to="/?category=warehouses"
                className={`nav-dropdown-item ${
                  currentCategory === 'warehouses' || currentCategory === 'warehouse'
                    ? 'active'
                    : ''
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuWarehouse size={16} />
                <span>{t('Warehouse')}</span>
              </Link>
              <Link
                to="/?category=cars"
                className={`nav-dropdown-item ${currentCategory === 'cars' ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuCar size={16} />
                <span>{t('Cars')}</span>
              </Link>
              <Link
                to="/?category=land"
                className={`nav-dropdown-item ${categoryParam === 'land' ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuLandPlot size={16} />
                <span>{t('Land & Plots')}</span>
              </Link>
              <Link
                to="/?category=commercial"
                className={`nav-dropdown-item ${categoryParam === 'commercial' ? 'active' : ''}`}
                onClick={() => setIsMenuOpen(false)}
              >
                <LuBuilding2 size={16} />
                <span>{t('Commercial & Shops')}</span>
              </Link>
            </div>
          )}

          <div className="nav-profile-dropdown-divider" />

          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuHouse size={16} />
                <span>{t('My Properties')}</span>
              </NavLink>

              <NavLink
                to="/messages"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuMessageSquare size={16} />
                <span>{t('Messages')}</span>
                {unreadChatCount > 0 && (
                  <span className="nav-dropdown-badge">
                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/properties/new"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuPlus size={16} />
                <span>{t('Add Property')}</span>
              </NavLink>

              <NavLink
                to="/bookmarks"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuBookmark size={16} />
                <span>{t('Bookmarks')}</span>
              </NavLink>

              <NavLink
                to={`/user/${user._id || user.id}`}
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuUser size={16} />
                <span>{t('Public Profile')}</span>
              </NavLink>

              <NavLink
                to="/settings"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuSettings size={16} />
                <span>{t('Settings')}</span>
              </NavLink>

              <div className="nav-profile-dropdown-divider" />

              <button
                type="button"
                className="nav-dropdown-item nav-dropdown-theme"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? <LuSun size={16} /> : <LuMoonStar size={16} />}
                <span>
                  {darkMode
                    ? t('Switch to Light Mode')
                    : t('Switch to Dark Mode')}
                </span>
              </button>

              <button
                type="button"
                className="nav-dropdown-item nav-dropdown-language"
                onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
              >
                <LuLanguages size={16} />
                <span>{language === 'am' ? 'English (EN)' : 'አማርኛ (Amharic)'}</span>
              </button>

              <div className="nav-profile-dropdown-divider" />

              <button
                type="button"
                className="nav-dropdown-item nav-dropdown-logout"
                onClick={() => {
                  setIsMenuOpen(false);
                  logoutUser();
                }}
              >
                <LuLogOut size={16} />
                <span>{t('Logout')}</span>
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuUser size={16} />
                <span>{t('Login')}</span>
              </NavLink>

              <div className="nav-profile-dropdown-divider" />

              <button
                type="button"
                className="nav-dropdown-item nav-dropdown-theme"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? <LuSun size={16} /> : <LuMoonStar size={16} />}
                <span>
                  {darkMode
                    ? t('Switch to Light Mode')
                    : t('Switch to Dark Mode')}
                </span>
              </button>

              <button
                type="button"
                className="nav-dropdown-item nav-dropdown-language"
                onClick={() => setLanguage(language === 'am' ? 'en' : 'am')}
              >
                <LuLanguages size={16} />
                <span>{language === 'am' ? 'English (EN)' : 'አማርኛ (Amharic)'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
