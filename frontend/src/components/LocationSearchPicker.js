import { useState, useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { LuMapPin, LuChevronDown, LuX, LuCheck } from 'react-icons/lu';
import { regionalLocations } from '../constants/locationOptions';
import { useI18n } from '../i18n';
import './LocationSearchPicker.css';

const LocationSearchPicker = forwardRef(function LocationSearchPicker(
  {
    value = '',
    onChange,
    placeholder,
    autoFocus = false,
    autoOpen = false,
    className = '',
  },
  ref
) {
  const { language, t } = useI18n();
  const [isOpen, setIsOpen] = useState(Boolean(autoOpen || autoFocus));
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoOpen) {
      setIsOpen(true);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [autoOpen]);

  useImperativeHandle(ref, () => ({
    open: () => {
      setIsOpen(true);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    },
    close: () => {
      setIsOpen(false);
    },
    toggle: () => {
      setIsOpen((prev) => !prev);
    },
    focus: () => {
      inputRef.current?.focus();
    },
  }));

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Handle escape key
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  // Filter regional locations based on typed query
  const filteredGroups = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return regionalLocations;

    const results = [];
    for (const group of regionalLocations) {
      const regionMatch =
        group.regionAm.toLowerCase().includes(q) ||
        group.regionEn.toLowerCase().includes(q);

      const matchingCities = group.cities.filter(
        (c) =>
          c.am.toLowerCase().includes(q) ||
          c.en.toLowerCase().includes(q) ||
          regionMatch
      );

      if (matchingCities.length > 0) {
        results.push({
          ...group,
          cities: matchingCities,
        });
      }
    }
    return results;
  }, [value]);

  const handleSelect = (cityLabel) => {
    if (onChange) {
      onChange(cityLabel);
    }
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (onChange) {
      onChange('');
    }
    inputRef.current?.focus();
  };

  const hasMatches = filteredGroups.some((g) => g.cities.length > 0);

  return (
    <div
      className={`location-search-picker ${isOpen ? 'is-open' : ''} ${className}`}
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      <div className="location-picker-input-wrap">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder || t('All Locations')}
          className="location-picker-input"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-label={t('Location')}
        />

        <div className="location-picker-actions">
          {value && (
            <button
              type="button"
              className="location-picker-clear-btn"
              onClick={handleClear}
              title={t('Clear')}
              aria-label={t('Clear')}
            >
              <LuX size={14} />
            </button>
          )}
          <button
            type="button"
            className={`location-picker-toggle-btn ${isOpen ? 'is-active' : ''}`}
            onClick={() => setIsOpen((prev) => !prev)}
            title={t('Toggle locations menu')}
            aria-label={t('Toggle locations menu')}
            aria-expanded={isOpen}
            tabIndex={-1}
          >
            <LuChevronDown size={15} />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="location-picker-dropdown" role="listbox">
          {/* Quick Option: All Locations */}
          <div
            className={`location-picker-item all-locations-item ${!value ? 'is-selected' : ''}`}
            onClick={() => handleSelect('')}
            role="option"
            aria-selected={!value}
          >
            <span className="location-picker-item-label">
              {t('All Locations')} ({t('ሁሉም ቦታዎች')})
            </span>
            {!value && <LuCheck size={14} className="location-picker-check" />}
          </div>

          <div className="location-picker-divider" />

          {/* Grouped Regions & Cities */}
          {hasMatches ? (
            <div className="location-picker-groups">
              {filteredGroups.map((group) => {
                const groupTitle =
                  language === 'en' ? group.regionEn : group.regionAm;
                return (
                  <div key={group.regionAm} className="location-picker-group">
                    <div className="location-picker-group-title">
                      {groupTitle}
                    </div>
                    <div className="location-picker-group-items">
                      {group.cities.map((city) => {
                        const cityLabel = language === 'en' ? city.en : city.am;
                        const isSelected =
                          value.trim().toLowerCase() === city.am.toLowerCase() ||
                          value.trim().toLowerCase() === city.en.toLowerCase();

                        return (
                          <div
                            key={city.am}
                            className={`location-picker-item ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => handleSelect(cityLabel)}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <span className="location-picker-item-name">
                              {cityLabel}
                            </span>
                            <span className="location-picker-item-sub">
                              {language === 'en' ? city.am : city.en}
                            </span>
                            {isSelected && (
                              <LuCheck size={14} className="location-picker-check" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="location-picker-no-match">
              <p className="no-match-text">
                {t('No preset match for')} &ldquo;<strong>{value}</strong>&rdquo;
              </p>
              <button
                type="button"
                className="use-custom-location-btn"
                onClick={() => setIsOpen(false)}
              >
                <LuMapPin size={14} />
                <span>
                  {t('Search for')} &ldquo;{value}&rdquo;
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default LocationSearchPicker;
