import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuSearch, LuSlidersHorizontal, LuBookmark, LuBookmarkCheck } from 'react-icons/lu';
import PropertyCard from '../components/PropertyCard';
import Modal from '../components/Modal';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../context/BookmarkContext';
import { useI18n } from '../i18n';
import locationOptions, { getLocationLabel } from '../constants/locationOptions';
import './Home.css';

function Home() {
  const { isAuthenticated } = useAuth();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [featuredProperty, setFeaturedProperty] = useState(null);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchPopupOpen, setIsSearchPopupOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    availability: 'any',
  });
  const { t, language } = useI18n();

  const loadProperties = useCallback(async () => {
    try {
      setError('');
      const data = await apiFetch('/properties');
      setProperties(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (properties.length === 0) {
      setFeaturedProperty(null);
      return;
    }
    const randomIndex = Math.floor(Math.random() * properties.length);
    setFeaturedProperty(properties[randomIndex]);
  }, [properties]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsSearching(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (filters.location.trim()) {
        params.set('location', filters.location.trim());
      }
      if (filters.minPrice) {
        params.set('minPrice', filters.minPrice);
      }
      if (filters.maxPrice) {
        params.set('maxPrice', filters.maxPrice);
      }
      if (filters.availability !== 'any') {
        params.set(
          'isAvailable',
          filters.availability === 'available' ? 'true' : 'false'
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
  };

  const handleClear = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      availability: 'any',
    });
    setError('');
    loadProperties();
  };

  const hasActiveFilters = Boolean(
    filters.location ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.availability !== 'any'
  );

  const getActiveFilterCount = () => {
    let count = 0;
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

  const renderFilterFields = () => (
    <div className="search-row">
      <label>
        {t('Location')}
        <select
          name="location"
          value={filters.location}
          onChange={handleFilterChange}
        >
          <option value="">{t('Any')}</option>
          {locationOptions.map((locationOption) => (
            <option key={locationOption} value={locationOption}>
              {getLocationLabel(locationOption, language)}
            </option>
          ))}
        </select>
      </label>

      <label>
        {t('Min Price')}
        <input
          type="number"
          name="minPrice"
          value={filters.minPrice}
          onChange={handleFilterChange}
          placeholder="0 ETB"
          min="0"
        />
      </label>

      <label>
        {t('Max Price')}
        <input
          type="number"
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleFilterChange}
          placeholder="e.g. 20000 ETB"
          min="0"
        />
      </label>

      <label>
        {t('Availability')}
        <select
          name="availability"
          value={filters.availability}
          onChange={handleFilterChange}
        >
          <option value="any">{t('Any')}</option>
          <option value="available">{t('Available')}</option>
          <option value="unavailable">{t('Unavailable')}</option>
        </select>
      </label>
    </div>
  );

  const handleViewDetails = (property) => {
    if (!isAuthenticated) {
      setSelectedPropertyId(property._id);
      setLoginModalMessage(t('You must sign in to view details'));
      setIsLoginModalOpen(true);
      return;
    }
    navigate(`/property/${property._id}`);
  };

  const handleRequireLogin = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setLoginModalMessage(t('You must sign in to bookmark listings'));
    setIsLoginModalOpen(true);
  };

  return (
    <section>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-kicker">{t('Find your next home')}</p>
          <h1>{t('Rent smarter with verified listings.')}</h1>
          <p className="hero-subtitle">
            {t(
              'Browse handpicked properties, compare prices, and secure your next place in minutes.'
            )}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                if (window.innerWidth <= 768) {
                  setIsSearchPopupOpen(true);
                } else {
                  document
                    .querySelector('.desktop-search-panel')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              {t('Start Searching')}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() =>
                document
                  .querySelector('.properties-grid')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {t('View Listings')}
            </button>
          </div>
          <div className="hero-stats">
            <span>{t('Curated listings')}</span>
            <span>{t('Transparent pricing')}</span>
            <span>{t('Instant contact')}</span>
          </div>
        </div>
        <div className="hero-media">
          <div className="hero-card">
            <div className="hero-card-header">
              <h3>{t('Featured Today')}</h3>
              {featuredProperty && (
                <button
                  type="button"
                  className={`property-bookmark-btn hero-bookmark-btn ${isBookmarked(featuredProperty._id) ? 'is-bookmarked' : ''}`}
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const result = await toggleBookmark(featuredProperty._id);
                    if (result?.requireAuth) {
                      handleRequireLogin(featuredProperty._id);
                    }
                  }}
                  aria-label={isBookmarked(featuredProperty._id) ? t('Remove bookmark') : t('Bookmark property')}
                  title={isBookmarked(featuredProperty._id) ? t('Remove bookmark') : t('Bookmark property')}
                >
                  {isBookmarked(featuredProperty._id) ? <LuBookmarkCheck size={18} /> : <LuBookmark size={18} />}
                </button>
              )}
            </div>
            {featuredProperty ? (
              <>
                <p>
                  {featuredProperty.title} • {getLocationLabel(featuredProperty.location, language)}
                </p>
                <div className="hero-card-price">
                  {featuredProperty.price
                    ? featuredProperty.price.toLocaleString()
                    : '0'}{' '}
                  ETB/ month
                </div>
              </>
            ) : (
              <>
                <p>{t('Add your first property to highlight it here.')}</p>
                <div className="hero-card-price">{t('No listings yet')}</div>
              </>
            )}
          </div>
          <div className="hero-image" aria-hidden="true" />
        </div>
      </section>

      <header className="page-header">
        <h2>{t('Available Properties')}</h2>
      </header>

      {/* Desktop Search Panel */}
      <form
        className="search-panel desktop-search-panel"
        onSubmit={handleSearch}
      >
        {renderFilterFields()}
        <div className="search-actions">
          <button type="submit" className="primary-btn" disabled={isSearching}>
            {isSearching ? t('Searching...') : t('Search')}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleClear}
          >
            {t('Clear')}
          </button>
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

      {/* Mobile Search Modal Popup */}
      <Modal
        open={isSearchPopupOpen}
        onClose={() => setIsSearchPopupOpen(false)}
        title={t('Search & Filters')}
        size="compact"
      >
        <form className="search-modal-form" onSubmit={handleSearch}>
          {renderFilterFields()}
          <div className="search-modal-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={isSearching}
            >
              {isSearching ? t('Searching...') : t('Show Properties')}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                handleClear();
                setIsSearchPopupOpen(false);
              }}
            >
              {t('Clear Filters')}
            </button>
          </div>
        </form>
      </Modal>

      <div className="properties-grid" id="listings">
        {error ? (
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
        ) : properties.length > 0 ? (
          properties.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              onViewDetails={handleViewDetails}
              onRequireLogin={handleRequireLogin}
            />
          ))
        ) : (
          <p className="properties-empty-msg">{t('No properties found.')}</p>
        )}
      </div>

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
