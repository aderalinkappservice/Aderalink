import { useState, useEffect, useRef, useMemo } from 'react';
import {
  LuSearch,
  LuX,
  LuMapPin,
  LuCheck,
} from 'react-icons/lu';
import LocationSearchPicker from './LocationSearchPicker';
import SearchRecommendations from './SearchRecommendations';
import { useI18n } from '../i18n';
import { filterProperties } from '../utils/flexibleSearch';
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
  onFilterChange,
  searchQuery = '',
  onSearchQueryChange,
  onApplySearch,
  onClearSearch,
  isSearching = false,
  properties = [],
  resultCount,
}) {
  const { t, language } = useI18n();

  // Local draft state so user can cancel or apply
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [localFilters, setLocalFilters] = useState(filters);
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(Boolean(searchQuery));

  const searchInputRef = useRef(null);

  // Sync state when opened
  useEffect(() => {
    if (isOpen) {
      setLocalQuery(searchQuery || '');
      setLocalFilters(filters || { location: '', minPrice: '', maxPrice: '', availability: 'any' });
      setIsSuggestionsVisible(Boolean(searchQuery));
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, searchQuery, filters]);

  // Compute real-time flexible matched count based on localQuery + localFilters
  const computedCount = useMemo(() => {
    if (!properties || properties.length === 0) return 0;
    return filterProperties(properties, {
      query: localQuery,
      location: localFilters.location,
      minPrice: localFilters.minPrice,
      maxPrice: localFilters.maxPrice,
      availability: localFilters.availability,
    }).length;
  }, [properties, localQuery, localFilters]);

  const displayCount = computedCount !== undefined ? computedCount : resultCount;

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
    const emptyFilters = { location: '', minPrice: '', maxPrice: '', availability: 'any' };
    setLocalFilters(emptyFilters);
    if (onSearchQueryChange) onSearchQueryChange('');
    if (onFilterChange) onFilterChange(emptyFilters);
    if (onClearSearch) onClearSearch();
  };

  const handleApply = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (onSearchQueryChange) onSearchQueryChange(localQuery);
    if (onFilterChange) onFilterChange(localFilters);
    if (onApplySearch) onApplySearch(localFilters, localQuery);
    onClose();
  };

  const hasActiveFilters = Boolean(
    localQuery ||
      localFilters.location ||
      localFilters.minPrice ||
      localFilters.maxPrice ||
      localFilters.availability !== 'any'
  );

  return (
    <div
      className="mobile-search-sheet-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mobile-search-sheet-card">
        {/* Minimal Sheet Header */}
        <div className="mobile-sheet-header">
          <button
            type="button"
            className="mobile-sheet-back-btn"
            onClick={onClose}
            aria-label={t('Close search')}
          >
            <LuX size={20} />
          </button>

          <span className="mobile-sheet-title">{t('Search & Filters')}</span>

          {hasActiveFilters ? (
            <button
              type="button"
              className="mobile-sheet-reset-btn"
              onClick={handleClearAll}
            >
              {t('Clear')}
            </button>
          ) : (
            <div style={{ width: 44 }} />
          )}
        </div>

        {/* Sheet Content */}
        <div className="mobile-sheet-content">
          {/* Top Search Card (Airbnb "Where?" card) */}
          <div className="mobile-sheet-card-box mobile-hero-search-card">
            <h2 className="mobile-sheet-hero-heading">{t('Where to?')}</h2>

            <div className="mobile-sheet-hero-search">
              <LuSearch size={20} className="mobile-sheet-hero-icon" />
              <input
                ref={searchInputRef}
                type="text"
                className="mobile-sheet-hero-input"
                placeholder={t('Search city, neighborhood, keyword...')}
                value={localQuery}
                onChange={(e) => {
                  setLocalQuery(e.target.value);
                  setIsSuggestionsVisible(true);
                }}
                onFocus={() => {
                  if (localQuery.trim().length > 0) {
                    setIsSuggestionsVisible(true);
                  }
                }}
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
                    setIsSuggestionsVisible(false);
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t('Clear search query')}
                >
                  <LuX size={16} />
                </button>
              )}
            </div>

            {/* Predictive Autocomplete Recommendations (Matches screenshot) */}
            {isSuggestionsVisible && localQuery.trim().length > 0 ? (
              <SearchRecommendations
                query={localQuery}
                onSelect={(selectedText) => {
                  setLocalQuery(selectedText);
                  setIsSuggestionsVisible(false);
                  if (onSearchQueryChange) onSearchQueryChange(selectedText);
                  if (onFilterChange) onFilterChange(localFilters);
                  if (onApplySearch) onApplySearch(localFilters, selectedText);
                  onClose();
                }}
                properties={properties}
                variant="mobile-sheet"
              />
            ) : (
              /* Popular Destinations */
              <div className="mobile-hero-destinations-block">
                <span className="mobile-sheet-section-title">
                  {t('Popular Destinations')}
                </span>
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
            )}
          </div>

          {/* Location Box */}
          <div className="mobile-sheet-card-box">
            <label className="mobile-card-box-label">{t('Location / Region')}</label>
            <LocationSearchPicker
              value={localFilters.location}
              onChange={(val) => handleFilterChange('location', val)}
              placeholder={t('All Locations')}
            />
          </div>

          {/* Price Range Box */}
          <div className="mobile-sheet-card-box">
            <label className="mobile-card-box-label">{t('Price Range (ETB)')}</label>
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

          {/* Availability Box */}
          <div className="mobile-sheet-card-box">
            <label className="mobile-card-box-label">{t('Availability')}</label>
            <div className="mobile-availability-pills">
              {[
                { value: 'any', label: t('Any') },
                { value: 'available', label: t('Available') },
                { value: 'unavailable', label: t('Unavailable') },
              ].map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className={`mobile-avail-btn mobile-avail-${s.value} ${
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

        {/* Minimal Sticky Bottom Action Bar */}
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
            disabled={isSearching}
          >
            <LuSearch size={15} />
            <span>
              {isSearching
                ? t('Searching...')
                : displayCount !== undefined
                ? `${t('Show Results')} (${displayCount})`
                : t('Search')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
