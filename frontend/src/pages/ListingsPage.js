import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LuSearch,
  LuSlidersHorizontal,
  LuMapPin,
  LuBanknote,
  LuTag,
  LuX,
  LuHouse,
  LuLayoutGrid,
  LuWarehouse,
  LuCar,
  LuLandPlot,
  LuBuilding2,
} from 'react-icons/lu';
import PropertyCard from '../components/PropertyCard';
import Modal from '../components/Modal';
import LocationSearchPicker from '../components/LocationSearchPicker';
import MobileSearchDrawer from '../components/MobileSearchDrawer';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import { getLocationLabel } from '../constants/locationOptions';
import { detectRegion } from '../utils/regionUtils';
import BackToListings from '../components/BackToListings';
import './Home.css';
import './ListingsPage.css';

function ListingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [properties, setProperties] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchPopupOpen, setIsSearchPopupOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);

  const { t, language } = useI18n();

  const qParam = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(qParam);
  const [isDesktopTextInputActive, setIsDesktopTextInputActive] = useState(Boolean(qParam));
  const desktopSearchInputRef = useRef(null);

  const locationParam = searchParams.get('location') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const availabilityParam = searchParams.get('isAvailable') || 'any';

  const [filters, setFilters] = useState({
    location: locationParam,
    minPrice: minPriceParam,
    maxPrice: maxPriceParam,
    availability: availabilityParam,
  });

  // Keep internal filter state in sync if URL params change
  useEffect(() => {
    setSearchQuery(qParam);
    if (qParam) {
      setIsDesktopTextInputActive(true);
    }
    setFilters({
      location: locationParam,
      minPrice: minPriceParam,
      maxPrice: maxPriceParam,
      availability: availabilityParam,
    });
  }, [qParam, locationParam, minPriceParam, maxPriceParam, availabilityParam]);

  // Broadcast filter updates to Navbar compact search pill
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('aderalink:filters-changed', { detail: filters })
    );
  }, [filters]);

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

  const getPropertyCategory = useCallback((p) => {
    if (p.category) {
      const c = p.category.toLowerCase().trim();
      if (c === 'homes' || c === 'home') return 'homes';
      if (c === 'warehouse' || c === 'warehouses') return 'warehouses';
      if (c === 'cars' || c === 'car') return 'cars';
      if (c === 'land') return 'land';
      if (c === 'commercial') return 'commercial';
      return c;
    }
    const title = (p.title || '').toLowerCase();
    if (title.match(/መጋዘን|warehouse/)) return 'warehouses';
    if (title.match(/መኪና|car|vitz|corolla|vehicle/)) return 'cars';
    if (title.match(/መሬት|land|ቦታ/)) return 'land';
    if (title.match(/ሱቅ|ንግድ|commercial/)) return 'commercial';
    return 'homes';
  }, []);

  const filteredProperties = useMemo(() => {
    let list = properties;

    // Filter by Category
    if (categoryParam && categoryParam !== 'all') {
      const q = categoryParam.toLowerCase().trim();
      list = list.filter((p) => {
        const propCat = getPropertyCategory(p);
        if (q === 'homes' || q === 'home') return propCat === 'homes';
        if (q === 'warehouses' || q === 'warehouse') return propCat === 'warehouses';
        if (q === 'cars' || q === 'car') return propCat === 'cars';
        if (q === 'land') return propCat === 'land';
        if (q === 'commercial') return propCat === 'commercial';
        return propCat === q || (p.title || '').toLowerCase().includes(q);
      });
    }

    // Filter by Location / Region
    if (locationParam && locationParam.trim()) {
      const targetLoc = locationParam.trim().toLowerCase();
      list = list.filter((p) => {
        const propLoc = (p.location || '').toLowerCase();
        if (propLoc.includes(targetLoc) || targetLoc.includes(propLoc)) {
          return true;
        }
        const region = detectRegion(p.location);
        if (
          region.nameEn.toLowerCase().includes(targetLoc) ||
          targetLoc.includes(region.nameEn.toLowerCase()) ||
          region.nameAm.includes(targetLoc)
        ) {
          return true;
        }
        return false;
      });
    }

    // Filter by Min Price
    if (filters.minPrice) {
      const min = Number(filters.minPrice);
      if (Number.isFinite(min)) {
        list = list.filter((p) => Number(p.price) >= min);
      }
    }

    // Filter by Max Price
    if (filters.maxPrice) {
      const max = Number(filters.maxPrice);
      if (Number.isFinite(max)) {
        list = list.filter((p) => Number(p.price) <= max);
      }
    }

    // Filter by Availability
    if (filters.availability === 'available') {
      list = list.filter((p) => p.isAvailable !== false);
    } else if (filters.availability === 'unavailable') {
      list = list.filter((p) => p.isAvailable === false);
    }

    // Filter by Keyword / Text Search
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const title = (p.title || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        const loc = (p.location || '').toLowerCase();
        const cat = (p.category || '').toLowerCase();
        const city = (p.locationDetails?.city || '').toLowerCase();
        const neighborhood = (p.locationDetails?.neighborhood || '').toLowerCase();
        const region = (p.locationDetails?.region || '').toLowerCase();
        return (
          title.includes(q) ||
          desc.includes(q) ||
          loc.includes(q) ||
          cat.includes(q) ||
          city.includes(q) ||
          neighborhood.includes(q) ||
          region.includes(q)
        );
      });
    }

    return list;
  }, [properties, categoryParam, locationParam, searchQuery, filters, getPropertyCategory]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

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

  // Listen for search triggered from expanded Navbar search on scroll
  useEffect(() => {
    const handleTriggerSearch = (e) => {
      if (e.detail) {
        const next = e.detail;
        setFilters(next);
        const newParams = new URLSearchParams(searchParams);
        if (next.location && next.location.trim()) {
          newParams.set('location', next.location.trim());
        } else {
          newParams.delete('location');
        }
        if (next.minPrice) {
          newParams.set('minPrice', next.minPrice);
        } else {
          newParams.delete('minPrice');
        }
        if (next.maxPrice) {
          newParams.set('maxPrice', next.maxPrice);
        } else {
          newParams.delete('maxPrice');
        }
        if (next.availability && next.availability !== 'any') {
          newParams.set('isAvailable', next.availability);
        } else {
          newParams.delete('isAvailable');
        }
        setSearchParams(newParams);
      }
    };
    window.addEventListener('aderalink:trigger-search', handleTriggerSearch);
    return () =>
      window.removeEventListener('aderalink:trigger-search', handleTriggerSearch);
  }, [searchParams, setSearchParams]);

  const handleSearchSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery && searchQuery.trim()) {
      newParams.set('q', searchQuery.trim());
    } else {
      newParams.delete('q');
    }
    if (filters.location.trim()) {
      newParams.set('location', filters.location.trim());
    } else {
      newParams.delete('location');
    }
    if (filters.minPrice) {
      newParams.set('minPrice', filters.minPrice);
    } else {
      newParams.delete('minPrice');
    }
    if (filters.maxPrice) {
      newParams.set('maxPrice', filters.maxPrice);
    } else {
      newParams.delete('maxPrice');
    }
    if (filters.availability !== 'any') {
      newParams.set('isAvailable', filters.availability);
    } else {
      newParams.delete('isAvailable');
    }
    setSearchParams(newParams);
    setIsSearchPopupOpen(false);
  };

  const handleCategorySelect = (cat) => {
    const newParams = new URLSearchParams(searchParams);
    if (!cat || cat === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat);
    }
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      availability: 'any',
    });
    const newParams = new URLSearchParams();
    if (categoryParam && categoryParam !== 'all') {
      newParams.set('category', categoryParam);
    }
    setSearchParams(newParams);
  };

  const removeLocationFilter = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('location');
    setSearchParams(newParams);
    setFilters((prev) => ({ ...prev, location: '' }));
  };

  const removeCategoryFilter = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('category');
    setSearchParams(newParams);
  };

  const handleViewDetails = (property) => {
    navigate(`/property/${property._id}`);
  };

  const handleRequireLogin = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setLoginModalMessage(t('You must sign in to bookmark listings'));
    setIsLoginModalOpen(true);
  };

  // Determine Title
  const pageTitle = useMemo(() => {
    const locLabel = locationParam
      ? getLocationLabel(locationParam, language) || locationParam
      : '';

    let catLabel = '';
    if (categoryParam === 'homes' || categoryParam === 'home') catLabel = t('Homes');
    else if (categoryParam === 'warehouses' || categoryParam === 'warehouse')
      catLabel = t('Warehouses');
    else if (categoryParam === 'cars' || categoryParam === 'car') catLabel = t('Cars');
    else if (categoryParam === 'land') catLabel = t('Land & Plots');
    else if (categoryParam === 'commercial') catLabel = t('Commercial Spaces');
    else catLabel = t('Listings');

    if (locLabel && catLabel) {
      return `${catLabel} ${t('in')} ${locLabel}`;
    }
    if (locLabel) {
      return `${t('Listings in')} ${locLabel}`;
    }
    return catLabel || t('All Listings');
  }, [locationParam, categoryParam, language, t]);

  return (
    <div className="listings-page-container">
      {/* Top Breadcrumb & Navigation */}
      <div className="listings-page-topbar">
        <BackToListings
          to={`/${categoryParam && categoryParam !== 'all' ? `?category=${categoryParam}` : ''}`}
        />
      </div>

      {/* Page Header */}
      <div className="listings-page-header">
        <div>
          <h1 className="listings-page-title">{pageTitle}</h1>
          <p className="listings-page-sub">
            {filteredProperties.length} {t('listings available for rent')}
          </p>
        </div>

        {/* Active Filter Chips */}
        <div className="listings-filter-chips">
          {locationParam && (
            <span className="listings-filter-chip">
              <LuMapPin size={13} />
              <span>{getLocationLabel(locationParam, language)}</span>
              <button
                type="button"
                onClick={removeLocationFilter}
                aria-label={t('Remove filter')}
              >
                <LuX size={12} />
              </button>
            </span>
          )}
          {categoryParam && categoryParam !== 'all' && (
            <span className="listings-filter-chip">
              <LuTag size={13} />
              <span>{t(categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1))}</span>
              <button
                type="button"
                onClick={removeCategoryFilter}
                aria-label={t('Remove filter')}
              >
                <LuX size={12} />
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Desktop Streamlined Integrated Search Bar (Exact Home Page Filter) */}
      <form
        className="search-panel desktop-search-panel"
        onSubmit={handleSearchSubmit}
      >
        {isDesktopTextInputActive ? (
          <div className="search-bar-inner text-search-mode">
            <div className="search-text-input-wrap">
              <LuSearch size={18} className="search-text-icon" />
              <input
                ref={desktopSearchInputRef}
                type="text"
                className="search-text-input"
                placeholder={t('Search by city, neighborhood, keyword, or title...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-text-clear-btn"
                  onClick={() => {
                    setSearchQuery('');
                    if (desktopSearchInputRef.current) desktopSearchInputRef.current.focus();
                  }}
                  aria-label={t('Clear search text')}
                >
                  <LuX size={15} />
                </button>
              )}
            </div>
            <button
              type="button"
              className={`search-filter-toggle-btn ${hasActiveFilters ? 'active' : ''}`}
              onClick={() => setIsDesktopTextInputActive(false)}
              title={t('Show detailed filters')}
            >
              <LuSlidersHorizontal size={15} />
              <span>{t('Filters')}</span>
              {getActiveFilterCount() > (searchQuery ? 1 : 0) && (
                <span className="filter-badge-count">
                  {getActiveFilterCount() - (searchQuery ? 1 : 0)}
                </span>
              )}
            </button>
            <button
              type="submit"
              className="search-submit-pill-btn"
              aria-label={t('Search')}
            >
              <LuSearch size={16} />
              <span>{t('Search')}</span>
            </button>
          </div>
        ) : (
          <div className="search-bar-inner">
            {/* Location Segment */}
            <div className="search-segment search-segment-location">
              <div className="search-segment-icon">
                <LuMapPin size={18} />
              </div>
              <div className="search-segment-body">
                <span className="search-segment-label">{t('Location')}</span>
                <LocationSearchPicker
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
            <div className="search-segment search-segment-price">
              <div className="search-segment-icon">
                <LuBanknote size={18} />
              </div>
              <div className="search-segment-body">
                <span className="search-segment-label">{t('Price (ETB)')}</span>
                <div className="search-price-inputs">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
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
            <div className="search-segment search-segment-status">
              <div className="search-segment-icon">
                <LuTag size={18} />
              </div>
              <div className="search-segment-body">
                <span className="search-segment-label">{t('Availability')}</span>
                <select
                  name="availability"
                  value={filters.availability}
                  onChange={handleFilterChange}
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
              {hasActiveFilters && (
                <button
                  type="button"
                  className="search-clear-pill-btn"
                  onClick={handleClearFilters}
                  title={t('Clear')}
                  aria-label={t('Clear')}
                >
                  <LuX size={15} />
                  <span>{t('Clear')}</span>
                </button>
              )}
              <button
                type="button"
                className="search-submit-pill-btn"
                onClick={() => {
                  setIsDesktopTextInputActive(true);
                  setTimeout(() => desktopSearchInputRef.current?.focus(), 50);
                }}
                aria-label={t('Search')}
              >
                <LuSearch size={16} />
                <span>{t('Search')}</span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Mobile One-Line Search Bar Trigger (Exact Home Page Filter) */}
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
          className={`mobile-category-pill ${categoryParam === 'all' ? 'active' : ''}`}
          onClick={() => handleCategorySelect('all')}
          role="tab"
          aria-selected={categoryParam === 'all'}
        >
          <LuLayoutGrid size={15} />
          <span>{t('All')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            categoryParam === 'homes' || categoryParam === 'home' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('homes')}
          role="tab"
          aria-selected={categoryParam === 'homes' || categoryParam === 'home'}
        >
          <LuHouse size={15} />
          <span>{t('Homes')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            categoryParam === 'warehouses' || categoryParam === 'warehouse'
              ? 'active'
              : ''
          }`}
          onClick={() => handleCategorySelect('warehouses')}
          role="tab"
          aria-selected={
            categoryParam === 'warehouses' || categoryParam === 'warehouse'
          }
        >
          <LuWarehouse size={15} />
          <span>{t('Warehouse')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            categoryParam === 'cars' || categoryParam === 'car' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('cars')}
          role="tab"
          aria-selected={categoryParam === 'cars' || categoryParam === 'car'}
        >
          <LuCar size={15} />
          <span>{t('Cars')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${categoryParam === 'land' ? 'active' : ''}`}
          onClick={() => handleCategorySelect('land')}
          role="tab"
          aria-selected={categoryParam === 'land'}
        >
          <LuLandPlot size={15} />
          <span>{t('Land & Plots')}</span>
        </button>
        <button
          type="button"
          className={`mobile-category-pill ${
            categoryParam === 'commercial' ? 'active' : ''
          }`}
          onClick={() => handleCategorySelect('commercial')}
          role="tab"
          aria-selected={categoryParam === 'commercial'}
        >
          <LuBuilding2 size={15} />
          <span>{t('Commercial')}</span>
        </button>
      </div>

      {/* Mobile Creative Search Drawer (Airbnb / Zillow inspired bottom sheet) */}
      <MobileSearchDrawer
        isOpen={isSearchPopupOpen}
        onClose={() => setIsSearchPopupOpen(false)}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        filters={filters}
        onFilterChange={setFilters}
        activeCategory={categoryParam}
        onCategoryChange={handleCategorySelect}
        onApplySearch={() => {
          setIsSearchPopupOpen(false);
          handleSearchSubmit();
        }}
        onClearSearch={() => {
          handleClearFilters();
          setIsSearchPopupOpen(false);
        }}
        isSearching={isLoading}
        resultCount={filteredProperties.length}
      />

      {/* Detailed Properties Grid */}
      <div className="properties-grid listings-detail-grid">
        {isLoading ? (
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
        ) : filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              onViewDetails={handleViewDetails}
              onRequireLogin={handleRequireLogin}
            />
          ))
        ) : (
          <div className="properties-empty-state">
            <p className="properties-empty-msg">
              {t('No properties found matching your criteria.')}
            </p>
            <button
              type="button"
              className="secondary-btn"
              onClick={handleClearFilters}
              style={{ marginTop: 12 }}
            >
              {t('Clear Filters')}
            </button>
          </div>
        )}
      </div>

      {/* Login Required Modal */}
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
                      : `/listings?${searchParams.toString()}`,
                  },
                });
              }}
            >
              {t('Login')}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ListingsPage;
