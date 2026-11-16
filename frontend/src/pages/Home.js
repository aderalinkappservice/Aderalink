import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LuSearch,
  LuSlidersHorizontal,
  LuShieldCheck,
  LuBadgeCheck,
  LuMessageSquare,
  LuMapPin,
  LuArrowRight,
  LuHouse,
  LuBanknote,
  LuTag,
  LuX,
  LuLayoutGrid,
  LuWarehouse,
  LuCar,
  LuLandPlot,
  LuBuilding2,
} from 'react-icons/lu';
import RegionalListingsRow from '../components/RegionalListingsRow';
import Modal from '../components/Modal';
import LocationSearchPicker from '../components/LocationSearchPicker';
import MobileSearchDrawer from '../components/MobileSearchDrawer';
import SearchRecommendations from '../components/SearchRecommendations';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { getLocationLabel } from '../constants/locationOptions';
import { groupPropertiesByRegion } from '../utils/regionUtils';
import { filterProperties } from '../utils/flexibleSearch';
import SEO from '../components/SEO';
import './Home.css';

function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchPopupOpen, setIsSearchPopupOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [searchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(qParam);
  const [isDesktopRecsOpen, setIsDesktopRecsOpen] = useState(false);
  const [selectedRecIndex, setSelectedRecIndex] = useState(-1);
  const [recCount, setRecCount] = useState(0);
  const desktopSearchWrapRef = useRef(null);
  const desktopSearchInputRef = useRef(null);
  const desktopLocationPickerRef = useRef(null);
  const desktopMinPriceRef = useRef(null);
  const desktopAvailabilityRef = useRef(null);

  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    availability: searchParams.get('isAvailable') || 'any',
  });
  const { t, language } = useI18n();
  const activeCategory = searchParams.get('category') || 'all';

  // Broadcast filter updates to Navbar compact search pill
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('aderalink:filters-changed', {
        detail: { ...filters, q: searchQuery },
      })
    );
  }, [filters, searchQuery]);

  // Listen for mobile search bar clicked on Navbar
  useEffect(() => {
    const handleOpenMobileSearch = () => {
      setIsSearchPopupOpen(true);
    };
    window.addEventListener('aderalink:open-mobile-search', handleOpenMobileSearch);
    return () =>
      window.removeEventListener('aderalink:open-mobile-search', handleOpenMobileSearch);
  }, []);

  useEffect(() => {
    if (searchParams.get('openSearch') === 'true') {
      setIsSearchPopupOpen(true);
    }
  }, [searchParams]);

  const displayedProperties = useMemo(() => {
    return filterProperties(properties, {
      query: searchQuery,
      location: filters.location,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      availability: filters.availability,
      category: activeCategory,
    });
  }, [properties, activeCategory, searchQuery, filters]);

  const regionalGroups = useMemo(() => {
    return groupPropertiesByRegion(displayedProperties);
  }, [displayedProperties]);

  const loadProperties = useCallback(async () => {
    setIsLoading(true);
    try {
      setError('');
      const data = await apiFetch('/properties');
      setProperties(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategorySelect = (cat) => {
    const newParams = new URLSearchParams(searchParams);
    if (!cat || cat === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat);
    }
    const query = newParams.toString();
    navigate(query ? `/?${query}` : '/');
  };

  const executeSearch = useCallback(
    async (searchFilters, queryText = searchQuery) => {
      setIsSearching(true);
      setError('');

      try {
        const params = new URLSearchParams();
        if (queryText && queryText.trim()) {
          params.set('q', queryText.trim());
        }
        if (searchFilters.location && searchFilters.location.trim()) {
          params.set('location', searchFilters.location.trim());
        }
        if (searchFilters.minPrice) {
          params.set('minPrice', searchFilters.minPrice);
        }
        if (searchFilters.maxPrice) {
          params.set('maxPrice', searchFilters.maxPrice);
        }
        if (searchFilters.availability && searchFilters.availability !== 'any') {
          params.set(
            'isAvailable',
            searchFilters.availability === 'available' ? 'true' : 'false'
          );
        }

        const path = params.toString()
          ? `/properties/search?${params.toString()}`
          : '/properties';
        const data = await apiFetch(path);
        setProperties(data);
        setIsSearchPopupOpen(false);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsSearching(false);
      }
    },
    [searchQuery]
  );

  const handleSearch = (e) => {
    if (e?.preventDefault) e.preventDefault();
    executeSearch(filters, searchQuery);
  };

  const handleClear = () => {
    setSearchQuery('');
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      availability: 'any',
    });
    setError('');
    loadProperties();
  };

  // Listen for search triggered from expanded Navbar search on scroll
  useEffect(() => {
    const handleTriggerSearch = (e) => {
      if (e.detail) {
        const { q: nextQ, ...nextFilters } = e.detail;
        if (nextQ !== undefined) setSearchQuery(nextQ);
        setFilters(nextFilters);
        executeSearch(nextFilters, nextQ !== undefined ? nextQ : searchQuery);
      }
    };
    window.addEventListener('aderalink:trigger-search', handleTriggerSearch);
    return () =>
      window.removeEventListener('aderalink:trigger-search', handleTriggerSearch);
  }, [executeSearch, searchQuery]);

  // Close desktop recommendations when clicking outside
  useEffect(() => {
    if (!isDesktopRecsOpen) return undefined;
    const handleClickOutside = (e) => {
      if (
        desktopSearchWrapRef.current &&
        !desktopSearchWrapRef.current.contains(e.target)
      ) {
        setIsDesktopRecsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDesktopRecsOpen]);

  const hasActiveFilters = Boolean(
    searchQuery ||
      filters.location ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.availability !== 'any'
  );

  const getActiveFilterCount = () => {
    let count = 0;
    if (searchQuery) count += 1;
    if (filters.location) count += 1;
    if (filters.minPrice) count += 1;
    if (filters.maxPrice) count += 1;
    if (filters.availability !== 'any') count += 1;
    return count;
  };

  const getMobileFilterTitle = () => {
    if (filters.location) {
      return getLocationLabel(filters.location, language);
    }
    return t('Where to?');
  };

  const getMobileFilterSummary = () => {
    const parts = [];
    if (filters.minPrice && filters.maxPrice) {
      parts.push(
        `${Number(filters.minPrice).toLocaleString()} - ${Number(
          filters.maxPrice
        ).toLocaleString()} ETB`
      );
    } else if (filters.minPrice) {
      parts.push(`≥ ${Number(filters.minPrice).toLocaleString()} ETB`);
    } else if (filters.maxPrice) {
      parts.push(`≤ ${Number(filters.maxPrice).toLocaleString()} ETB`);
    }
    if (filters.availability === 'available') {
      parts.push(t('Available'));
    } else if (filters.availability === 'unavailable') {
      parts.push(t('Unavailable'));
    }
    return parts.length > 0 ? parts.join(' • ') : t('Any price • Any type');
  };

  const handleViewDetails = (property) => {
    navigate(`/property/${property._id}`, { state: { from: '/' } });
  };

  const handleRequireLogin = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setLoginModalMessage(t('You must sign in to bookmark listings'));
    setIsLoginModalOpen(true);
  };

  const renderSearchControls = () => (
    <>
      {/* Desktop Streamlined Integrated Search Bar */}
      <form
        className="search-panel desktop-search-panel"
        onSubmit={handleSearch}
      >
        <div className="search-bar-inner">
          {/* Keyword / Text Query Segment */}
          <div
            className="search-segment search-segment-query"
            ref={desktopSearchWrapRef}
            onClick={() => desktopSearchInputRef.current?.focus()}
          >
            <div className="search-segment-icon">
              <LuSearch size={18} />
            </div>
            <div className="search-segment-body">
              <span className="search-segment-label">{t('Search')}</span>
              <div className="search-query-input-wrap">
                <input
                  ref={desktopSearchInputRef}
                  type="text"
                  className="search-segment-input"
                  placeholder={t('Title, keyword, area...')}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSelectedRecIndex(-1);
                    setIsDesktopRecsOpen(Boolean(e.target.value.trim()));
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setIsDesktopRecsOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (!isDesktopRecsOpen || recCount === 0) return;
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setSelectedRecIndex((prev) => (prev + 1 < recCount ? prev + 1 : 0));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setSelectedRecIndex((prev) => (prev > 0 ? prev - 1 : recCount - 1));
                    } else if (e.key === 'Escape') {
                      setIsDesktopRecsOpen(false);
                      setSelectedRecIndex(-1);
                    }
                  }}
                  aria-label={t('Search query')}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-text-clear-mini"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchQuery('');
                      setIsDesktopRecsOpen(false);
                      setSelectedRecIndex(-1);
                      if (desktopSearchInputRef.current) desktopSearchInputRef.current.focus();
                    }}
                    aria-label={t('Clear search text')}
                  >
                    <LuX size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Desktop Autocomplete Predictive Recommendations */}
            {isDesktopRecsOpen && searchQuery.trim().length > 0 && (
              <SearchRecommendations
                query={searchQuery}
                selectedIndex={selectedRecIndex}
                onSuggestionsCountChange={setRecCount}
                onSelect={(selectedText) => {
                  setSearchQuery(selectedText);
                  setIsDesktopRecsOpen(false);
                  setSelectedRecIndex(-1);
                  executeSearch(filters, selectedText);
                }}
                onClose={() => {
                  setIsDesktopRecsOpen(false);
                  setSelectedRecIndex(-1);
                }}
                properties={properties}
                variant="desktop-dropdown"
              />
            )}
          </div>

          <div className="search-bar-divider" />

          {/* Location Segment */}
          <div
            className="search-segment search-segment-location"
            onClick={() => desktopLocationPickerRef.current?.open()}
          >
            <div className="search-segment-icon">
              <LuMapPin size={18} />
            </div>
            <div className="search-segment-body">
              <span className="search-segment-label">{t('Location')}</span>
              <LocationSearchPicker
                ref={desktopLocationPickerRef}
                value={filters.location}
                onChange={(val) =>
                  setFilters((prev) => ({ ...prev, location: val }))
                }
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
                desktopMinPriceRef.current?.focus();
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
                  ref={desktopMinPriceRef}
                  type="number"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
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
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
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
              desktopAvailabilityRef.current?.focus();
              try {
                desktopAvailabilityRef.current?.showPicker?.();
              } catch (e) {}
            }}
          >
            <div className="search-segment-icon">
              <LuTag size={18} />
            </div>
            <div className="search-segment-body">
              <span className="search-segment-label">{t('Availability')}</span>
              <select
                ref={desktopAvailabilityRef}
                name="availability"
                value={filters.availability}
                onChange={handleFilterChange}
                className={`search-segment-select ${
                  filters.availability && filters.availability !== 'any'
                    ? `is-${filters.availability}`
                    : ''
                }`}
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
            {hasActiveFilters && (
              <button
                type="button"
                className="search-clear-pill-btn"
                onClick={handleClear}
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
              disabled={isSearching}
              aria-label={t('Search')}
            >
              <span>{isSearching ? t('Searching...') : t('Search')}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Mobile One-Line Search Bar Trigger */}
      <div
        className="mobile-search-bar"
        onClick={() => setIsSearchPopupOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsSearchPopupOpen(true);
          }
        }}
        aria-label={t('Open search filters')}
      >
        <div className="mobile-search-icon">
          <LuSearch size={18} />
        </div>
        <div className="mobile-search-text">
          <span className="mobile-search-main">{getMobileFilterTitle()}</span>
          <span className="mobile-search-sub">{getMobileFilterSummary()}</span>
        </div>
        <div
          className={`mobile-search-pill ${
            hasActiveFilters ? 'is-active' : ''
          }`}
          title={t('Filters')}
        >
          <LuSlidersHorizontal size={16} />
          {hasActiveFilters && (
            <span className="filter-badge-count">{getActiveFilterCount()}</span>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Category Bar (Below Search Bar) */}
      <div className="mobile-category-bar" role="tablist" aria-label={t('Categories')}>
        <button
          type="button"
          className={`mobile-category-pill ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => handleCategorySelect('all')}
          role="tab"
          aria-selected={activeCategory === 'all'}
        >
          <LuLayoutGrid size={15} />
          <span>{t('All')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            activeCategory === 'homes' || activeCategory === 'home' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('homes')}
          role="tab"
          aria-selected={activeCategory === 'homes' || activeCategory === 'home'}
        >
          <LuHouse size={15} />
          <span>{t('Homes')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            activeCategory === 'warehouses' || activeCategory === 'warehouse'
              ? 'active'
              : ''
          }`}
          onClick={() => handleCategorySelect('warehouses')}
          role="tab"
          aria-selected={
            activeCategory === 'warehouses' || activeCategory === 'warehouse'
          }
        >
          <LuWarehouse size={15} />
          <span>{t('Warehouse')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            activeCategory === 'cars' || activeCategory === 'car' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('cars')}
          role="tab"
          aria-selected={activeCategory === 'cars' || activeCategory === 'car'}
        >
          <LuCar size={15} />
          <span>{t('Cars')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${activeCategory === 'land' ? 'active' : ''}`}
          onClick={() => handleCategorySelect('land')}
          role="tab"
          aria-selected={activeCategory === 'land'}
        >
          <LuLandPlot size={15} />
          <span>{t('Land & Plots')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            activeCategory === 'commercial' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('commercial')}
          role="tab"
          aria-selected={activeCategory === 'commercial'}
        >
          <LuBuilding2 size={15} />
          <span>{t('Commercial')}</span>
        </button>
      </div>
    </>
  );

  // Unauthenticated visitors: render the public Landing Page
  if (!isAuthenticated) {
    return (
      <section className="landing-page">
        <SEO
          title={
            activeCategory && activeCategory !== 'all'
              ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} for Rent in Ethiopia`
              : 'Ethiopian Property & Vehicle Rental Platform'
          }
          description="AderaLink (አደራ ሊንክ) connects you directly to verified homes, apartments, condominium units, villas, car rentals, and warehouses across Addis Ababa and all Ethiopian regional states with transparent pricing."
          keywords="aderalink, adera link, ethiopian rentals, house for rent in ethiopia, house rent addis ababa, car rental addis ababa, warehouse rent ethiopia, condominium rent addis ababa, apartments for rent ethiopia, commercial space ethiopia, አደራ ሊንክ, አደራሊንክ, የቤት ኪራይ, የመኪና ኪራይ, የመጋዘን ኪራይ, ኮንዶሚኒየም ኪራይ, ቪላ ኪራይ"
        />
        {/* Landing Hero */}
        <section className="landing-hero">
          <div className="landing-hero-content">
            <h1>{t('Rent smarter with verified listings.')}</h1>
            <p className="landing-subtitle">
              {t(
                'Browse handpicked properties, compare prices, and connect directly with verified landlords across Ethiopia.'
              )}
            </p>
            <div className="landing-hero-actions">
              <button
                type="button"
                className="primary-btn landing-cta-btn"
                onClick={() => navigate('/register')}
              >
                {t('Get Started Free')} <LuArrowRight size={18} />
              </button>
              <button
                type="button"
                className="secondary-btn landing-signin-btn"
                onClick={() => navigate('/login')}
              >
                {t('Sign In')}
              </button>
            </div>
          </div>
        </section>

        {/* Search, Categories & Regional Listings Section on Landing Page */}
        <div className="landing-browse-section">
          {renderSearchControls()}

          {/* Explore by Region Rows on Landing Page */}
        <section className="landing-regional-section">
          <div className="landing-section-header">
            <h2>
              {activeCategory === 'homes' || activeCategory === 'home'
                ? t('Available Homes')
                : activeCategory === 'warehouses' || activeCategory === 'warehouse'
                ? t('Available Warehouses')
                : activeCategory === 'cars' || activeCategory === 'car'
                ? t('Available Cars')
                : activeCategory === 'land'
                ? t('Available Land & Plots')
                : activeCategory === 'commercial'
                ? t('Commercial Spaces')
                : t('Explore Properties by Region')}
            </h2>
            <p className="landing-section-sub">
              {displayedProperties.length} {t('listings available for rent')}
            </p>
          </div>

          {isLoading || isSearching ? (
            <div className="properties-loading-state">
              <div className="properties-loading-spinner" />
              <p className="properties-loading-msg">{t('Loading properties...')}</p>
            </div>
          ) : error ? (
            <div className="properties-error-state">
              <p className="properties-error-msg">{error}</p>
              <button
                type="button"
                className="primary-btn retry-btn"
                onClick={loadProperties}
              >
                {t('Try Again')}
              </button>
            </div>
          ) : regionalGroups.length > 0 ? (
            <div className="regional-rows-wrapper">
              {regionalGroups.map((region) => (
                <RegionalListingsRow
                  key={region.id}
                  region={region}
                  category={activeCategory}
                  onViewDetails={handleViewDetails}
                  onRequireLogin={handleRequireLogin}
                />
              ))}
            </div>
          ) : (
            <div className="properties-empty-state">
              <p className="properties-empty-msg">
                {activeCategory === 'homes' || activeCategory === 'home'
                  ? t('No homes listed yet.')
                  : activeCategory === 'warehouses' || activeCategory === 'warehouse'
                  ? t('No warehouses listed yet.')
                  : activeCategory === 'cars' || activeCategory === 'car'
                  ? t('No car rentals listed yet. Check back soon!')
                  : activeCategory === 'land'
                  ? t('No land or plots listed yet.')
                  : activeCategory === 'commercial'
                  ? t('No commercial spaces listed yet.')
                  : t('No properties found.')}
              </p>
            </div>
          )}
        </section>
      </div>

        {/* Features / Why Choose AderaLink */}
        <section className="landing-section">
          <div className="landing-section-header">
            <h2>{t('Why Choose AderaLink?')}</h2>
            <p className="landing-section-sub">
              {t(
                'A trusted, direct renting platform built specifically for modern living in Ethiopia.'
              )}
            </p>
          </div>

          <div className="landing-features-grid">
            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <LuShieldCheck size={26} />
              </div>
              <h3>{t('Verified Landlords')}</h3>
              <p>
                {t(
                  'Every landlord and listing undergoes verification to prevent fraud and scams.'
                )}
              </p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <LuMessageSquare size={26} />
              </div>
              <h3>{t('Direct Chat')}</h3>
              <p>
                {t(
                  'Message property owners directly with zero broker commission or hidden fees.'
                )}
              </p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <LuMapPin size={26} />
              </div>
              <h3>{t('Accurate Neighborhood Maps')}</h3>
              <p>
                {t(
                  'Explore exact GPS locations in your desired neighborhood with interactive maps.'
                )}
              </p>
            </div>

            <div className="landing-feature-card">
              <div className="landing-feature-icon">
                <LuBadgeCheck size={26} />
              </div>
              <h3>{t('Transparent Pricing')}</h3>
              <p>
                {t(
                  'Exact monthly rent, deposit requirements, and amenities clearly visible.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="landing-section landing-how-it-works">
          <div className="landing-section-header">
            <h2>{t('How It Works')}</h2>
          </div>

          <div className="landing-steps-grid">
            <div className="landing-step-card">
              <div className="landing-step-number">1</div>
              <h3>{t('Create Free Account')}</h3>
              <p>
                {t('Sign up in seconds using your email or Google account.')}
              </p>
            </div>

            <div className="landing-step-card">
              <div className="landing-step-number">2</div>
              <h3>{t('Find Your Ideal Home')}</h3>
              <p>
                {t('Filter by location, price, and availability with ease.')}
              </p>
            </div>

            <div className="landing-step-card">
              <div className="landing-step-number">3</div>
              <h3>{t('Chat & Move In')}</h3>
              <p>
                {t(
                  'Connect directly with verified owners and schedule viewings.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="landing-cta-banner">
          <h2>{t('Ready to Find Your Next Home?')}</h2>
          <p>
            {t(
              'Join thousands of renters and landlords finding their perfect match on AderaLink.'
            )}
          </p>
          <div className="landing-cta-actions">
            <button
              type="button"
              className="primary-btn landing-cta-btn"
              onClick={() => navigate('/register')}
            >
              {t('Get Started Free')} <LuArrowRight size={18} />
            </button>
            <button
              type="button"
              className="secondary-btn landing-signin-btn"
              onClick={() => navigate('/login')}
            >
              {t('Sign In')}
            </button>
          </div>
        </section>

        {/* Mobile Creative Search Drawer */}
        <MobileSearchDrawer
          isOpen={isSearchPopupOpen}
          onClose={() => setIsSearchPopupOpen(false)}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          filters={filters}
          onFilterChange={setFilters}
          properties={properties}
          onApplySearch={(appliedFilters, appliedQuery) => {
            setIsSearchPopupOpen(false);
            executeSearch(appliedFilters || filters, appliedQuery !== undefined ? appliedQuery : searchQuery);
          }}
          onClearSearch={() => {
            handleClear();
            setIsSearchPopupOpen(false);
          }}
          isSearching={isSearching}
          resultCount={displayedProperties.length}
        />

        {/* Sign In Required Modal Popup */}
        <Modal
          open={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          title={t('Sign In Required')}
          size="compact"
        >
          <div className="login-prompt-modal">
            <p className="login-prompt-msg">{loginModalMessage}</p>
            <div className="modal-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  navigate('/login');
                }}
              >
                {t('Sign In')}
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  navigate('/register');
                }}
              >
                {t('Register')}
              </button>
            </div>
          </div>
        </Modal>
      </section>
    );
  }

  // Authenticated users: directly display search filters and properties grid
  return (
    <section className="authenticated-home-page">
      <SEO
        title={
          activeCategory && activeCategory !== 'all'
            ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} for Rent in Ethiopia`
            : 'Ethiopian Property & Vehicle Rental Platform'
        }
        description="AderaLink (አደራ ሊንክ) connects you directly to verified homes, apartments, condominium units, villas, car rentals, and warehouses across Addis Ababa and all Ethiopian regional states with transparent pricing."
        keywords="aderalink, adera link, ethiopian rentals, house for rent in ethiopia, house rent addis ababa, car rental addis ababa, warehouse rent ethiopia, condominium rent addis ababa, apartments for rent ethiopia, commercial space ethiopia, አደራ ሊንክ, አደራሊንክ, የቤት ኪራይ, የመኪና ኪራይ, የመጋዘን ኪራይ, ኮንዶሚኒየም ኪራይ, ቪላ ኪራይ"
      />
      <div className="authenticated-home-header">
        <div>
          <h2>
            {activeCategory === 'homes' || activeCategory === 'home'
              ? t('Available Homes')
              : activeCategory === 'warehouses' || activeCategory === 'warehouse'
              ? t('Available Warehouses')
              : activeCategory === 'cars' || activeCategory === 'car'
              ? t('Available Cars')
              : activeCategory === 'land'
              ? t('Available Land & Plots')
              : activeCategory === 'commercial'
              ? t('Commercial Spaces')
              : t('Available Properties')}
          </h2>
          <p className="authenticated-home-sub">
            {displayedProperties.length} {t('listings available for rent')}
          </p>
        </div>
      </div>

      {/* Search & Category Controls */}
      {renderSearchControls()}

      {/* Mobile Creative Search Drawer (Shorter height, floating card) */}
      <MobileSearchDrawer
        isOpen={isSearchPopupOpen}
        onClose={() => setIsSearchPopupOpen(false)}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        filters={filters}
        onFilterChange={setFilters}
        properties={properties}
        onApplySearch={(appliedFilters, appliedQuery) => {
          setIsSearchPopupOpen(false);
          executeSearch(appliedFilters || filters, appliedQuery !== undefined ? appliedQuery : searchQuery);
        }}
        onClearSearch={() => {
          handleClear();
          setIsSearchPopupOpen(false);
        }}
        isSearching={isSearching}
        resultCount={displayedProperties.length}
      />

      {/* Regional Grouped Listings Rows (6 listings per row + See All card per region) */}
      <div className="regional-listings-container" id="listings">
        {isLoading || isSearching ? (
          <div className="properties-loading-state">
            <div className="properties-loading-spinner" />
            <p className="properties-loading-msg">{t('Loading properties...')}</p>
          </div>
        ) : error ? (
          <div className="properties-error-state">
            <p className="properties-error-msg">{error}</p>
            <button
              type="button"
              className="primary-btn retry-btn"
              onClick={loadProperties}
            >
              {t('Try Again')}
            </button>
          </div>
        ) : regionalGroups.length > 0 ? (
          <div className="regional-rows-wrapper">
            {regionalGroups.map((region) => (
              <RegionalListingsRow
                key={region.id}
                region={region}
                category={activeCategory}
                onViewDetails={handleViewDetails}
                onRequireLogin={handleRequireLogin}
              />
            ))}
          </div>
        ) : (
          <div className="properties-empty-state">
            <p className="properties-empty-msg">
              {activeCategory === 'homes' || activeCategory === 'home'
                ? t('No homes listed yet.')
                : activeCategory === 'warehouses' || activeCategory === 'warehouse'
                ? t('No warehouses listed yet.')
                : activeCategory === 'cars' || activeCategory === 'car'
                ? t('No car rentals listed yet. Check back soon!')
                : activeCategory === 'land'
                ? t('No land or plots listed yet.')
                : activeCategory === 'commercial'
                ? t('No commercial spaces listed yet.')
                : t('No properties found.')}
            </p>
          </div>
        )}
      </div>

      {/* SEO Informational Overview Section */}
      <section className="home-seo-overview" aria-label="About AderaLink Rentals">
        <div className="home-seo-container">
          <div className="home-seo-header">
            <h2>
              {language === 'am'
                ? 'አደራ ሊንክ (AderaLink) - የኢትዮጵያ አስተማማኝ የቤት፣ የመኪና እና የመጋዘን ኪራይ መድረክ'
                : 'AderaLink - Ethiopia’s Premier Rental Marketplace for Homes, Vehicles & Commercial Properties'}
            </h2>
            <p className="home-seo-lead">
              {language === 'am'
                ? 'በአዲስ አበባ እና በመላው ኢትዮጵያ የሚገኙ የተረጋገጡ የመኖሪያ ቤቶች፣ አፓርታማዎች፣ የኪራይ መኪኖች፣ መጋዘኖች እና የንግድ ቦታዎችን በቀላሉ ያግኙ ወይም ያከራዩ።'
                : 'Discover verified houses, modern apartments, daily & monthly car rentals, secure storage warehouses, and prime commercial spaces across Addis Ababa and Ethiopia.'}
            </p>
          </div>

          <div className="home-seo-grid">
            <div className="home-seo-card">
              <h3>
                <LuHouse size={18} />
                <span>{language === 'am' ? 'የመኖሪያ ቤቶች እና አፓርታማዎች' : 'Houses & Condominiums'}</span>
              </h3>
              <p>
                {language === 'am'
                  ? 'ቦሌ፣ ሲኤምሲ፣ ሳርቤት፣ ካዛንቺስ፣ ገርጂ እና ሌሎች ተመራጭ አካባቢዎች የሚገኙ ኮንዶሚኒየሞች፣ ቪላዎች እና ሙሉ አፓርታማዎች በተመጣጣኝ ዋጋ።'
                  : 'Rent quality villas, furnished studios, 20/80 condominiums, and luxury apartments in Bole, CMC, Sarbet, Kazanchis, Gerji, and top residential hubs.'}
              </p>
            </div>

            <div className="home-seo-card">
              <h3>
                <LuCar size={18} />
                <span>{language === 'am' ? 'የመኪና ኪራይ አገልግሎት' : 'Car & Vehicle Rentals'}</span>
              </h3>
              <p>
                {language === 'am'
                  ? 'ቶዮታ ቪትዝ (Vitz)፣ ኮሮላ (Corolla)፣ RAV4፣ አነስተኛ አውቶቡሶችና የጭነት መኪኖች በዕለት፣ በሳምንት ወይም በወር ኪራይ ከአስተማማኝ አከራዮች ጋር።'
                  : 'Rent Toyota Vitz, Corolla, compact SUVs, executive cars, and minibuses with transparent daily, weekly, or monthly rates.'}
              </p>
            </div>

            <div className="home-seo-card">
              <h3>
                <LuWarehouse size={18} />
                <span>{language === 'am' ? 'መጋዘኖችና የንግድ ቦታዎች' : 'Warehouses & Commercial'}</span>
              </h3>
              <p>
                {language === 'am'
                  ? 'ለማከማቻ፣ ለማምረቻ እና ለቢሮ አገልግሎት የሚውሉ ሰፋፊ መጋዘኖች፣ ሱቆች እና የንግድ አዳራሾች በዋና ዋና የኢትዮጵያ ከተሞች።'
                  : 'Find secure logistics warehouses, retail storefronts, and office spaces with direct owner contact and no hidden middlemen fees.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sign In Required Modal Popup */}
      <Modal
        open={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        title={t('Sign In Required')}
        size="compact"
      >
        <div className="login-modal-content">
          <p className="login-modal-message">
            {loginModalMessage || t('You must sign in to view details')}
          </p>
          <div className="login-modal-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setIsLoginModalOpen(false)}
            >
              {t('Cancel')}
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setIsLoginModalOpen(false);
                navigate('/login', {
                  state: {
                    from: selectedPropertyId
                      ? `/property/${selectedPropertyId}`
                      : '/',
                  },
                });
              }}
            >
              {t('Login')}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}

export default Home;
