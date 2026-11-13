import { useState, useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { LuMapPin, LuChevronDown, LuX, LuCheck } from 'react-icons/lu';
import { regionalLocations } from '../constants/locationOptions';
import ethiopiaHierarchy from '../constants/ethiopiaHierarchy.json';
import { useI18n } from '../i18n';
import './LocationSearchPicker.css';

// Pre-index all searchable locations across Ethiopia (Regions, Cities/Woredas, Sublocations/Neighborhoods)
const allIndexedLocations = (() => {
  const list = [];
  const seenKeys = new Set();

  for (const reg of ethiopiaHierarchy) {
    const regNameEn = reg.nameEn || '';
    const regNameAm = reg.nameAm || '';

    for (const woreda of reg.woredas || []) {
      const woredaEn = (woreda.nameEn || '').trim();
      const woredaAm = (woreda.nameAm || '').trim();

      const cityKey = `city_${woreda.id || woredaEn}`;
      if (!seenKeys.has(cityKey)) {
        seenKeys.add(cityKey);
        list.push({
          id: cityKey,
          type: 'city',
          nameEn: woredaEn,
          nameAm: woredaAm,
          parentEn: regNameEn,
          parentAm: regNameAm,
          regionEn: regNameEn,
          regionAm: regNameAm,
        });
      }

      // Index distinct sublocations / neighborhoods
      if (Array.isArray(woreda.cities)) {
        for (const sub of woreda.cities) {
          const subEn = (sub.nameEn || '').trim();
          const subAm = (sub.nameAm || '').trim();

          const isDistinct =
            (subAm && subAm !== woredaAm) ||
            (subEn && subEn.toLowerCase() !== woredaEn.toLowerCase());

          if (isDistinct) {
            const subKey = `sub_${sub.id || subEn}_${woreda.id}`;
            if (!seenKeys.has(subKey)) {
              seenKeys.add(subKey);
              list.push({
                id: subKey,
                type: 'sublocation',
                nameEn: subEn,
                nameAm: subAm,
                parentEn: woredaEn,
                parentAm: woredaAm,
                regionEn: regNameEn,
                regionAm: regNameAm,
              });
            }
          }
        }
      }
    }
  }

  return list;
})();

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

  // Filter locations:
  // If no search query, display grouped regional locations.
  // If search query is present, search across all indexed cities and sublocations.
  const searchResults = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return null;

    const matches = [];
    for (const item of allIndexedLocations) {
      const matchNameEn = item.nameEn.toLowerCase().includes(q);
      const matchNameAm = item.nameAm.toLowerCase().includes(q);
      const matchParentEn = item.parentEn.toLowerCase().includes(q);
      const matchParentAm = item.parentAm.toLowerCase().includes(q);

      if (matchNameEn || matchNameAm || matchParentEn || matchParentAm) {
        let score = 0;
        if (item.nameEn.toLowerCase() === q || item.nameAm.toLowerCase() === q) {
          score = 5;
        } else if (
          item.nameEn.toLowerCase().startsWith(q) ||
          item.nameAm.toLowerCase().startsWith(q)
        ) {
          score = 4;
        } else if (matchNameEn || matchNameAm) {
          score = 3;
        } else if (
          item.parentEn.toLowerCase().startsWith(q) ||
          item.parentAm.toLowerCase().startsWith(q)
        ) {
          score = 2;
        } else {
          score = 1;
        }

        matches.push({ item, score });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 40).map((m) => m.item);
  }, [value]);

  // Regional groups for browsing when input is empty
  const defaultRegionalGroups = useMemo(() => {
    return regionalLocations;
  }, []);

  const handleSelect = (selectedLabel) => {
    if (onChange) {
      onChange(selectedLabel);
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

          {/* Searched Items with Sublocations & Cities */}
          {searchResults ? (
            searchResults.length > 0 ? (
              <div className="location-picker-search-list">
                {searchResults.map((item) => {
                  const primaryName = language === 'en' ? item.nameEn : item.nameAm;
                  const secondaryName = language === 'en' ? item.nameAm : item.nameEn;
                  const parentName = language === 'en' ? item.parentEn : item.parentAm;
                  const regionName = language === 'en' ? item.regionEn : item.regionAm;

                  const isSelected =
                    value.trim().toLowerCase() === item.nameAm.toLowerCase() ||
                    value.trim().toLowerCase() === item.nameEn.toLowerCase();

                  const isSub = item.type === 'sublocation';
                  const typeLabel = isSub
                    ? (language === 'en' ? 'Neighborhood' : 'ሰፈር')
                    : (language === 'en' ? 'City' : 'ከተማ');

                  return (
                    <div
                      key={item.id}
                      className={`location-picker-item location-picker-match-item ${
                        isSelected ? 'is-selected' : ''
                      }`}
                      onClick={() => handleSelect(primaryName)}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="location-picker-item-text">
                        <div className="location-picker-item-top">
                          <span className="location-picker-item-name">
                            {primaryName}
                          </span>
                          {secondaryName && secondaryName !== primaryName && (
                            <span className="location-picker-item-sub">
                              ({secondaryName})
                            </span>
                          )}
                          <span
                            className={`location-picker-type-badge ${
                              isSub ? 'badge-neighborhood' : 'badge-city'
                            }`}
                          >
                            {typeLabel}
                          </span>
                        </div>
                        <div className="location-picker-item-meta">
                          {isSub
                            ? `${parentName} · ${regionName}`
                            : regionName}
                        </div>
                      </div>
                      {isSelected && (
                        <LuCheck size={14} className="location-picker-check" />
                      )}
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
            )
          ) : (
            /* Default Grouped Regions & Cities (when no typed query) */
            <div className="location-picker-groups">
              {defaultRegionalGroups.map((group) => {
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
          )}
        </div>
      )}
    </div>
  );
});

export default LocationSearchPicker;
