import { useState, useEffect, useRef } from 'react';
import {
  LuSearch,
  LuX,
  LuArrowLeft,
  LuMapPin,
  LuBanknote,
  LuTag,
  LuLayoutGrid,
  LuHouse,
  LuWarehouse,
  LuCar,
  LuLandPlot,
  LuBuilding2,
  LuCheck,
  LuRotateCcw,
} from 'react-icons/lu';
import LocationSearchPicker from './LocationSearchPicker';
import { useI18n } from '../i18n';
import './MobileSearchDrawer.css';

const POPULAR_CITIES = [
  { en: 'Addis Ababa', am: 'አዲስ አበባ' },
  { en: 'Hawassa', am: 'ሐዋሳ' },
  { en: 'Bahir Dar', am: 'ባህር ዳር' },
  { en: 'Mekelle', am: 'መቐለ' },
  { en: 'Adama', am: 'አዳማ' },
  { en: 'Axum', am: 'አክሱም' },
  { en: 'Gondar', am: 'ጎንደር' },
  { en: 'Bishoftu', am: 'ቢሾፍቱ' },
  { en: 'Dire Dawa', am: 'ድሬዳዋ' },
  { en: 'Dessie', am: 'ደሴ' },
];

const PRICE_PRESETS = [
  { label: '< 10k', min: '', max: '10000' },
  { label: '10k – 25k', min: '10000', max: '25000' },
  { label: '25k – 50k', min: '25000', max: '50000' },
  { label: '50k+', min: '50000', max: '' },
];

export default function MobileSearchDrawer({
  isOpen,
  onClose,
  filters = { location: '', minPrice: '', maxPrice: '', availability: 'any' },
  onApplyFilters,
  searchQuery = '',
  onSearchQueryChange,
  activeCategory = 'all',
  onCategoryChange,
  totalResultsCount,
}) {
  const { t, language } = useI18n();

  // Local draft state so user can cancel or apply
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [localFilters, setLocalFilters] = useState(filters);
  const [localCategory, setLocalCategory] = useState(activeCategory);

  const searchInputRef = useRef(null);

  // Sync state when opened
  useEffect(() => {
    if (isOpen) {
      setLocalQuery(searchQuery || '');
      setLocalFilters(filters || { location: '', minPrice: '', maxPrice: '', availability: 'any' });
      setLocalCategory(activeCategory || 'all');
      document.body.style.overflow = 'hidden';

      // Auto focus search input with slight delay
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 150);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, searchQuery, filters, activeCategory]);

  if (!isOpen) return null;

  const handleFilterChange = (field, value) => {
    setLocalFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleCityQuickSelect = (city) => {
    const selected = language === 'am' ? city.am : city.en;
    if (localFilters.location === selected) {
      handleFilterChange('location', '');
    } else {
      handleFilterChange('location', selected);
    }
  };

  const handlePricePresetSelect = (preset) => {
    if (localFilters.minPrice === preset.min && localFilters.maxPrice === preset.max) {
      setLocalFilters((prev) => ({ ...prev, minPrice: '', maxPrice: '' }));
    } else {
      setLocalFilters((prev) => ({ ...prev, minPrice: preset.min, maxPrice: preset.max }));
    }
  };

  const handleClearAll = () => {
    setLocalQuery('');
    setLocalFilters({ location: '', minPrice: '', maxPrice: '', availability: 'any' });
    setLocalCategory('all');
  };

  const handleApply = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (onSearchQueryChange) onSearchQueryChange(localQuery);
    if (onCategoryChange && localCategory !== activeCategory) {
      onCategoryChange(localCategory);
    }
    if (onApplyFilters) {
      onApplyFilters(localFilters, localQuery, localCategory);
    }
    onClose();
  };

  const hasActiveFilters = Boolean(
    localQuery ||
      localFilters.location ||
      localFilters.minPrice ||
      localFilters.maxPrice ||
      localFilters.availability !== 'any' ||
      localCategory !== 'all'
  );

  return (
    <div className="mobile-search-sheet-overlay" role="dialog" aria-modal="true">
      <div className="mobile-search-sheet-card">
        {/* Sheet Top Header */}
        <div className="mobile-sheet-header">
          <button
            type="button"
            className="mobile-sheet-back-btn"
            onClick={onClose}
            aria-label={t('Close search')}
          >
            <LuArrowLeft size={22} />
          </button>

          <span className="mobile-sheet-title">{t('Search & Filters')}</span>

          {hasActiveFilters ? (
            <button
              type="button"
              className="mobile-sheet-reset-btn"
              onClick={handleClearAll}
            >
              <LuRotateCcw size={14} />
              <span>{t('Reset')}</span>
            </button>
          ) : (
            <div style={{ width: 40 }} />
          )}
        </div>

        {/* Scrollable Sheet Content */}
        <div className="mobile-sheet-content">
          {/* Hero Live Search Input Bar */}
          <div className="mobile-sheet-hero-search">
            <LuSearch size={18} className="mobile-sheet-hero-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="mobile-sheet-hero-input"
              placeholder={t('Search properties, keywords, cities...')}
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleApply(e);
                }
              }}
            />
            {localQuery && (
              <button
                type="button"
                className="mobile-sheet-clear-input"
                onClick={() => {
                  setLocalQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label={t('Clear search query')}
              >
                <LuX size={16} />
              </button>
            )}
          </div>

          {/* Popular Ethiopian Cities (Airbnb-inspired destination chips) */}
          <div className="mobile-sheet-section">
            <div className="mobile-sheet-section-header">
              <span className="mobile-sheet-section-title">
                {t('Popular Destinations')}
              </span>
              <span className="mobile-sheet-section-subtitle">
                {t('Tap to filter instantly')}
              </span>
            </div>
            <div className="mobile-sheet-cities-scroll">
              {POPULAR_CITIES.map((city) => {
                const cityName = language === 'am' ? city.am : city.en;
                const isSelected =
                  localFilters.location &&
                  (localFilters.location.toLowerCase() === city.en.toLowerCase() ||
                    localFilters.location === city.am);

                return (
                  <button
                    key={city.en}
                    type="button"
                    className={`mobile-city-chip ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => handleCityQuickSelect(city)}
                  >
                    <LuMapPin size={14} className="city-chip-icon" />
                    <span>{cityName}</span>
                    {isSelected && <LuCheck size={13} className="city-chip-check" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Quick Selector */}
          <div className="mobile-sheet-section">
            <span className="mobile-sheet-section-title">{t('Category')}</span>
            <div className="mobile-sheet-categories-grid">
              {[
                { id: 'all', label: t('All'), icon: LuLayoutGrid },
                { id: 'homes', label: t('Homes'), icon: LuHouse },
                { id: 'warehouses', label: t('Warehouse'), icon: LuWarehouse },
                { id: 'cars', label: t('Cars'), icon: LuCar },
                { id: 'land', label: t('Land & Plots'), icon: LuLandPlot },
                { id: 'commercial', label: t('Commercial'), icon: LuBuilding2 },
              ].map((cat) => {
                const Icon = cat.icon;
                const isCatSelected = localCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`mobile-sheet-category-pill ${
                      isCatSelected ? 'is-selected' : ''
                    }`}
                    onClick={() => setLocalCategory(cat.id)}
                  >
                    <Icon size={16} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Filters: Location, Price, Availability */}
          <div className="mobile-sheet-section">
            <span className="mobile-sheet-section-title">{t('Filters & Details')}</span>

            {/* Location Filter Card */}
            <div className="mobile-filter-card">
              <div className="mobile-filter-card-header">
                <LuMapPin size={16} className="filter-card-icon" />
                <span className="filter-card-label">{t('Location / Region')}</span>
              </div>
              <LocationSearchPicker
                value={localFilters.location}
                onChange={(val) => handleFilterChange('location', val)}
                placeholder={t('All Locations')}
              />
            </div>

            {/* Price Filter Card */}
            <div className="mobile-filter-card">
              <div className="mobile-filter-card-header">
                <LuBanknote size={16} className="filter-card-icon" />
                <span className="filter-card-label">{t('Price Range (ETB / mo)')}</span>
              </div>

              {/* Quick Price Preset Chips */}
              <div className="mobile-price-presets">
                {PRICE_PRESETS.map((p) => {
                  const isActive =
                    localFilters.minPrice === p.min && localFilters.maxPrice === p.max;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      className={`mobile-price-preset-chip ${isActive ? 'is-active' : ''}`}
                      onClick={() => handlePricePresetSelect(p)}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="mobile-price-inputs-row">
                <div className="mobile-price-field">
                  <span className="price-field-tag">{t('Min')}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={localFilters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  />
                </div>
                <span className="price-field-divider">–</span>
                <div className="mobile-price-field">
                  <span className="price-field-tag">{t('Max')}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Any"
                    value={localFilters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Availability Filter Card */}
            <div className="mobile-filter-card">
              <div className="mobile-filter-card-header">
                <LuTag size={16} className="filter-card-icon" />
                <span className="filter-card-label">{t('Availability')}</span>
              </div>
              <div className="mobile-availability-pills">
                {[
                  { value: 'any', label: t('Any Status') },
                  { value: 'available', label: t('Available Only') },
                  { value: 'unavailable', label: t('Unavailable') },
                ].map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    className={`mobile-avail-btn ${
                      localFilters.availability === s.value ? 'is-selected' : ''
                    }`}
                    onClick={() => handleFilterChange('availability', s.value)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Sticky Bottom Bar */}
        <div className="mobile-sheet-bottom-bar">
          <button
            type="button"
            className="mobile-sheet-clear-text-btn"
            onClick={handleClearAll}
            disabled={!hasActiveFilters}
          >
            {t('Clear all')}
          </button>

          <button
            type="button"
            className="mobile-sheet-submit-btn"
            onClick={handleApply}
          >
            <LuSearch size={17} />
            <span>
              {totalResultsCount !== undefined
                ? `${t('Show Results')} (${totalResultsCount})`
                : t('Search Listings')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
