import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  LuLandPlot,
  LuBuilding2,
  LuWrench,
  LuBriefcase,
  LuSearch,
  LuMapPin,
  LuBanknote,
  LuTag,
  LuX,
  LuSlidersHorizontal,
  LuPlus,
  LuPhoneCall,
  LuUserPlus,
} from 'react-icons/lu';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import { getLocationLabel } from '../constants/locationOptions';
import LocationSearchPicker from './LocationSearchPicker';
import SearchRecommendations from './SearchRecommendations';
import './Navbar.css';

function Navbar({ user, logoutUser, darkMode, setDarkMode, isAdminPortal = false }) {
  const navLinkClass = ({ isActive }) =>
    `nav-link${isActive ? ' active' : ''}`;
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOtherOpen, setIsOtherOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  const profileRef = useRef(null);
  const otherMenuRef = useRef(null);
  const { language, setLanguage, t } = useI18n();
  const { token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const categoryParam = searchParams.get('category');
  const currentCategory = categoryParam || (location.pathname === '/' ? 'all' : '');
  const isOtherActive = ['land', 'commercial', 'machinery', 'services'].includes(categoryParam);
  const showCategoryTabs =
    !isAdminPortal &&
    (location.pathname === '/' || location.pathname === '/listings');

  const [navbarFilters, setNavbarFilters] = useState(() => ({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    availability:
      searchParams.get('isAvailable') === 'true'
        ? 'available'
        : searchParams.get('isAvailable') === 'false'
        ? 'unavailable'
        : 'any',
  }));

  // Detect scroll: switch only once the first section / main search panel has scrolled up out of view
  useEffect(() => {
    const handleScroll = () => {
      const searchPanel = document.querySelector('.desktop-search-panel');
      let scrolled = false;
      if (searchPanel) {
        const rect = searchPanel.getBoundingClientRect();
        // The navbar is ~64px high; transition when the panel has completely scrolled under/past it
        scrolled = rect.bottom <= 70;
      } else {
        scrolled = window.scrollY > 220;
      }
      setIsScrolled(scrolled);
      if (!scrolled) {
        setIsExpandedSearchOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Listen for active filter changes from Home and ListingsPage
  useEffect(() => {
    const handleFiltersChanged = (e) => {
      if (e.detail) {
        setNavbarFilters(e.detail);
      }
    };
    window.addEventListener('aderalink:filters-changed', handleFiltersChanged);
    return () =>
      window.removeEventListener('aderalink:filters-changed', handleFiltersChanged);
  }, []);

  const [isExpandedSearchOpen, setIsExpandedSearchOpen] = useState(false);
  const [activeExpandedSegment, setActiveExpandedSegment] = useState('query');

  const expandedSearchWrapRef = useRef(null);
  const expandedSearchInputRef = useRef(null);
  const expandedLocationPickerRef = useRef(null);
  const expandedMinPriceRef = useRef(null);
  const expandedAvailabilityRef = useRef(null);

  const [isNavbarRecsOpen, setIsNavbarRecsOpen] = useState(false);
  const [selectedNavbarRecIndex, setSelectedNavbarRecIndex] = useState(-1);
  const [navbarRecCount, setNavbarRecCount] = useState(0);

  // When clicking compact pill in navbar: expand in-place without scrolling to top!
  const handleOpenExpandedSearch = (segment = 'query') => {
    setActiveExpandedSegment(segment);
    setIsExpandedSearchOpen(true);
  };

  // When expanded search opens, auto-trigger the clicked segment's popup / focus
  useEffect(() => {
    if (!isExpandedSearchOpen) return;
    if (activeExpandedSegment === 'query') {
      setTimeout(() => {
        expandedSearchInputRef.current?.focus();
      }, 50);
    } else if (activeExpandedSegment === 'location') {
      setTimeout(() => {
        expandedLocationPickerRef.current?.open();
      }, 50);
    } else if (activeExpandedSegment === 'price') {
      setTimeout(() => {
        expandedMinPriceRef.current?.focus();
        expandedMinPriceRef.current?.select?.();
      }, 50);
    } else if (activeExpandedSegment === 'availability') {
      setTimeout(() => {
        expandedAvailabilityRef.current?.focus();
        try {
          expandedAvailabilityRef.current?.showPicker?.();
        } catch (e) {
          // ignore if showPicker requires direct user gesture in some browsers
        }
      }, 50);
    }
  }, [isExpandedSearchOpen, activeExpandedSegment]);

  // Close navbar recommendations dropdown on outside click
  useEffect(() => {
    if (!isNavbarRecsOpen) return undefined;
    const handleClickOutside = (e) => {
      if (
        expandedSearchWrapRef.current &&
        !expandedSearchWrapRef.current.contains(e.target)
      ) {
        setIsNavbarRecsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNavbarRecsOpen]);

  // Close expanded search on Escape key
  useEffect(() => {
    if (!isExpandedSearchOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsExpandedSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpandedSearchOpen]);

  // Close expanded search when user scrolls away significantly
  useEffect(() => {
    if (!isExpandedSearchOpen) return undefined;
    const initialY = window.scrollY;
    const handleScroll = () => {
      if (Math.abs(window.scrollY - initialY) > 80) {
        setIsExpandedSearchOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isExpandedSearchOpen]);

  // Filter change handlers for expanded navbar search
  const handleExpandedFilterChange = (e) => {
    const { name, value } = e.target;
    setNavbarFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleExpandedLocationChange = (val) => {
    setNavbarFilters((prev) => ({ ...prev, location: val }));
  };

  const handleExpandedSearchSubmit = (e, customFilters) => {
    if (e?.preventDefault) e.preventDefault();
    setIsExpandedSearchOpen(false);
    setIsNavbarRecsOpen(false);
    const targetFilters = customFilters || navbarFilters;

    if (location.pathname === '/' || location.pathname === '/listings') {
      window.dispatchEvent(
        new CustomEvent('aderalink:trigger-search', { detail: targetFilters })
      );
    } else {
      const params = new URLSearchParams();
      if (targetFilters.q && targetFilters.q.trim()) params.set('q', targetFilters.q.trim());
      if (targetFilters.location) params.set('location', targetFilters.location);
      if (targetFilters.minPrice) params.set('minPrice', targetFilters.minPrice);
      if (targetFilters.maxPrice) params.set('maxPrice', targetFilters.maxPrice);
      if (targetFilters.availability && targetFilters.availability !== 'any') {
        params.set(
          'isAvailable',
          targetFilters.availability === 'available' ? 'true' : 'false'
        );
      }
      navigate(params.toString() ? `/?${params.toString()}` : '/');
    }
  };

  const handleExpandedClear = () => {
    const cleared = {
      q: '',
      location: '',
      minPrice: '',
      maxPrice: '',
      availability: 'any',
    };
    setNavbarFilters(cleared);
    setIsNavbarRecsOpen(false);
    window.dispatchEvent(
      new CustomEvent('aderalink:trigger-search', { detail: cleared })
    );
  };

  const getMobileFilterTitle = () => {
    if (navbarFilters.location) {
      return getLocationLabel(navbarFilters.location, language);
    }
    return t('Where to?');
  };

  const getMobileFilterSummary = () => {
    const parts = [];
    if (navbarFilters.minPrice && navbarFilters.maxPrice) {
      parts.push(
        `${Number(navbarFilters.minPrice).toLocaleString()} - ${Number(
          navbarFilters.maxPrice
        ).toLocaleString()} ETB`
      );
    } else if (navbarFilters.minPrice) {
      parts.push(`≥ ${Number(navbarFilters.minPrice).toLocaleString()} ETB`);
    } else if (navbarFilters.maxPrice) {
      parts.push(`≤ ${Number(navbarFilters.maxPrice).toLocaleString()} ETB`);
    } else {
      parts.push(t('Any price'));
    }

    if (navbarFilters.availability === 'available') {
      parts.push(t('Available'));
    } else if (navbarFilters.availability === 'unavailable') {
      parts.push(t('Unavailable'));
    } else {
      parts.push(t('Any type'));
    }

    return parts.join(' • ');
  };

  const handleMobileSearchClick = () => {
    if (location.pathname !== '/' && location.pathname !== '/listings') {
      navigate('/?openSearch=true');
      return;
    }
    window.dispatchEvent(new CustomEvent('aderalink:open-mobile-search'));
  };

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
      <div className={`navbar-inner ${showCategoryTabs ? 'has-mobile-search' : ''}`}>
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

        {/* Mobile In-Navbar Search Bar Trigger */}
        {showCategoryTabs && (
          <div
            className="navbar-mobile-search-trigger"
            onClick={handleMobileSearchClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleMobileSearchClick();
              }
            }}
            aria-label={t('Open search filters')}
          >
            <div className="navbar-mobile-search-icon">
              <LuSearch size={16} />
            </div>
            <div className="navbar-mobile-search-text">
              <span className="navbar-mobile-search-title">
                {getMobileFilterTitle()}
              </span>
              <span className="navbar-mobile-search-sub">
                {getMobileFilterSummary()}
              </span>
            </div>
            <div className="navbar-mobile-filter-badge" aria-hidden="true">
              <LuSlidersHorizontal size={14} />
            </div>
          </div>
        )}

        {/* Center Navigation Area: Category Tabs <-> Compact Search Bar */}
        {showCategoryTabs && (
          <div className="navbar-center-area">
            {/* Category Tabs (visible when unscrolled OR when search is expanded on scroll) */}
            <div
              className={`navbar-category-tabs ${
                isScrolled && !isExpandedSearchOpen ? 'is-hidden' : ''
              }`}
            >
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

            {/* Compact Search Bar Pill (visible when scrolled and not expanded) */}
            <div
              className={`navbar-compact-search ${
                isScrolled && !isExpandedSearchOpen ? 'is-visible' : ''
              }`}
              onClick={() => handleOpenExpandedSearch('query')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenExpandedSearch('query');
                }
              }}
              aria-label={t('Search')}
            >
              <button
                type="button"
                className="compact-search-segment compact-search-segment-query"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExpandedSearch('query');
                }}
              >
                <span className="compact-search-text">
                  {navbarFilters.q || t('Search')}
                </span>
              </button>

              <span className="compact-search-divider" />

              <button
                type="button"
                className="compact-search-segment"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExpandedSearch('location');
                }}
              >
                <span className="compact-search-text">
                  {navbarFilters.location
                    ? getLocationLabel(navbarFilters.location, language)
                    : t('Location')}
                </span>
              </button>

              <span className="compact-search-divider" />

              <button
                type="button"
                className="compact-search-segment"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExpandedSearch('price');
                }}
              >
                <span className="compact-search-text">
                  {navbarFilters.minPrice && navbarFilters.maxPrice
                    ? `${Number(navbarFilters.minPrice).toLocaleString()} - ${Number(navbarFilters.maxPrice).toLocaleString()}`
                    : navbarFilters.minPrice
                    ? `≥ ${Number(navbarFilters.minPrice).toLocaleString()}`
                    : navbarFilters.maxPrice
                    ? `≤ ${Number(navbarFilters.maxPrice).toLocaleString()}`
                    : t('Price')}
                </span>
              </button>

              <span className="compact-search-divider" />

              <button
                type="button"
                className="compact-search-segment"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExpandedSearch('availability');
                }}
              >
                <span className="compact-search-text">
                  {navbarFilters.availability === 'available'
                    ? t('Available')
                    : navbarFilters.availability === 'unavailable'
                    ? t('Unavailable')
                    : t('Availability')}
                </span>
              </button>

              <div
                className="compact-search-btn-icon"
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenExpandedSearch('query');
                }}
              >
                <LuSearch size={14} />
              </div>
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
              {/* Add Property Button just to the left of the language toggle */}
              <Link
                to={user ? '/create-listing' : '/login?redirect=/create-listing'}
                className="nav-add-property-btn"
                title={t('Add Property')}
              >
                <LuPlus size={15} className="nav-add-property-icon" />
                <span>{t('Add Property')}</span>
              </Link>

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
                        to="/create-listing"
                        className="nav-dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <LuPlus size={16} />
                        <span>{t('Add Property')}</span>
                      </NavLink>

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
                        <span>{t('Profile')}</span>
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

          <div className="nav-profile-dropdown-divider" />

          {user ? (
            <>
              <NavLink
                to={`/user/${user._id || user.id}`}
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuUser size={16} />
                <span>{t('Profile')}</span>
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

              <NavLink
                to="/contact"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuPhoneCall size={16} />
                <span>{t('Contact Us')}</span>
              </NavLink>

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

              <NavLink
                to="/register"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuUserPlus size={16} />
                <span>{t('Create Account')}</span>
              </NavLink>

              <div className="nav-profile-dropdown-divider" />

              <NavLink
                to="/contact"
                className="nav-dropdown-item"
                onClick={() => setIsMenuOpen(false)}
              >
                <LuPhoneCall size={16} />
                <span>{t('Contact Us')}</span>
              </NavLink>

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

      {/* Expanded Floating Search Bar on Scroll (Airbnb In-Place Overlay) */}
      {showCategoryTabs && isScrolled && isExpandedSearchOpen && (
        <div className="navbar-expanded-search-container">
          <form
            className="search-panel navbar-expanded-search-panel desktop-search-panel"
            onSubmit={handleExpandedSearchSubmit}
          >
            <div className="search-bar-inner">
              {/* Keyword / Text Query Segment */}
              <div
                className="search-segment search-segment-query"
                ref={expandedSearchWrapRef}
                onClick={() => expandedSearchInputRef.current?.focus()}
              >
                <div className="search-segment-icon">
                  <LuSearch size={18} />
                </div>
                <div className="search-segment-body">
                  <span className="search-segment-label">{t('Search')}</span>
                  <div className="search-query-input-wrap">
                    <input
                      ref={expandedSearchInputRef}
                      type="text"
                      className="search-segment-input"
                      placeholder={t('Title, keyword, area...')}
                      value={navbarFilters.q || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNavbarFilters((prev) => ({ ...prev, q: val }));
                        setSelectedNavbarRecIndex(-1);
                        setIsNavbarRecsOpen(Boolean(val.trim()));
                      }}
                      onFocus={() => {
                        if ((navbarFilters.q || '').trim()) setIsNavbarRecsOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (!isNavbarRecsOpen || navbarRecCount === 0) return;
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setSelectedNavbarRecIndex((prev) => (prev + 1 < navbarRecCount ? prev + 1 : 0));
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          setSelectedNavbarRecIndex((prev) => (prev > 0 ? prev - 1 : navbarRecCount - 1));
                        } else if (e.key === 'Escape') {
                          setIsNavbarRecsOpen(false);
                          setSelectedNavbarRecIndex(-1);
                        }
                      }}
                      aria-label={t('Search query')}
                    />
                    {navbarFilters.q && (
                      <button
                        type="button"
                        className="search-text-clear-mini"
                        onClick={(e) => {
                          e.stopPropagation();
                          setNavbarFilters((prev) => ({ ...prev, q: '' }));
                          setIsNavbarRecsOpen(false);
                          setSelectedNavbarRecIndex(-1);
                          if (expandedSearchInputRef.current) expandedSearchInputRef.current.focus();
                        }}
                        aria-label={t('Clear search text')}
                      >
                        <LuX size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Autocomplete Predictive Recommendations */}
                {isNavbarRecsOpen && (navbarFilters.q || '').trim().length > 0 && (
                  <SearchRecommendations
                    query={navbarFilters.q}
                    selectedIndex={selectedNavbarRecIndex}
                    onSuggestionsCountChange={setNavbarRecCount}
                    onSelect={(selectedText) => {
                      const updated = { ...navbarFilters, q: selectedText };
                      setNavbarFilters(updated);
                      setIsNavbarRecsOpen(false);
                      setSelectedNavbarRecIndex(-1);
                      handleExpandedSearchSubmit(undefined, updated);
                    }}
                    onClose={() => {
                      setIsNavbarRecsOpen(false);
                      setSelectedNavbarRecIndex(-1);
                    }}
                    variant="desktop-dropdown"
                  />
                )}
              </div>

              <div className="search-bar-divider" />

              {/* Location Segment */}
              <div
                className="search-segment search-segment-location"
                onClick={() => expandedLocationPickerRef.current?.open()}
              >
                <div className="search-segment-icon">
                  <LuMapPin size={18} />
                </div>
                <div className="search-segment-body">
                  <span className="search-segment-label">{t('Location')}</span>
                  <LocationSearchPicker
                    ref={expandedLocationPickerRef}
                    autoOpen={activeExpandedSegment === 'location'}
                    value={navbarFilters.location}
                    onChange={handleExpandedLocationChange}
                    placeholder={t('All Locations')}
                  />
                </div>
              </div>

              <div className="search-bar-divider" />

              {/* Price Range Segment */}
              <div
                className="search-segment search-segment-price"
                onClick={(e) => {
                  if (e.target.tagName !== 'INPUT') {
                    expandedMinPriceRef.current?.focus();
                  }
                }}
              >
                <div className="search-segment-icon">
                  <LuBanknote size={18} />
                </div>
                <div className="search-segment-body">
                  <span className="search-segment-label">{t('Price (ETB)')}</span>
                  <div className="search-price-inputs">
                    <input
                      ref={expandedMinPriceRef}
                      type="number"
                      name="minPrice"
                      value={navbarFilters.minPrice}
                      onChange={handleExpandedFilterChange}
                      onClick={(e) => e.stopPropagation()}
                      placeholder={t('Min')}
                      min="0"
                      className="search-range-input"
                      aria-label={t('Min Price')}
                    />
                    <span className="search-range-sep">–</span>
                    <input
                      type="number"
                      name="maxPrice"
                      value={navbarFilters.maxPrice}
                      onChange={handleExpandedFilterChange}
                      onClick={(e) => e.stopPropagation()}
                      placeholder={t('Max')}
                      min="0"
                      className="search-range-input"
                      aria-label={t('Max Price')}
                    />
                  </div>
                </div>
              </div>

              <div className="search-bar-divider" />

              {/* Availability Segment */}
              <div
                className="search-segment search-segment-status"
                onClick={() => {
                  expandedAvailabilityRef.current?.focus();
                  try {
                    expandedAvailabilityRef.current?.showPicker?.();
                  } catch (e) {}
                }}
              >
                <div className="search-segment-icon">
                  <LuTag size={18} />
                </div>
                <div className="search-segment-body">
                  <span className="search-segment-label">{t('Availability')}</span>
                  <select
                    ref={expandedAvailabilityRef}
                    name="availability"
                    value={navbarFilters.availability}
                    onChange={handleExpandedFilterChange}
                    className="search-segment-select"
                    aria-label={t('Availability')}
                  >
                    <option value="any">{t('Any')}</option>
                    <option value="available">{t('Available Only')}</option>
                    <option value="unavailable">{t('Unavailable')}</option>
                  </select>
                </div>
              </div>

              {/* Integrated Actions */}
              <div className="search-bar-actions">
                {(navbarFilters.q ||
                  navbarFilters.location ||
                  navbarFilters.minPrice ||
                  navbarFilters.maxPrice ||
                  navbarFilters.availability !== 'any') && (
                  <button
                    type="button"
                    className="search-clear-pill-btn"
                    onClick={handleExpandedClear}
                    title={t('Clear')}
                    aria-label={t('Clear')}
                  >
                    <LuX size={15} />
                    <span>{t('Clear')}</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="search-submit-pill-btn"
                  aria-label={t('Search')}
                >
                  <LuSearch size={16} />
                  <span>{t('Search')}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Dimmed Backdrop when search is expanded */}
      {showCategoryTabs && isScrolled && isExpandedSearchOpen && (
        <div
          className="navbar-search-backdrop"
          onClick={() => setIsExpandedSearchOpen(false)}
          aria-hidden="true"
        />
      )}
    </nav>
  );
}

export default Navbar;
