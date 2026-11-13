import { useState, useRef, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { LuMapPin, LuChevronDown, LuChevronRight, LuX, LuCheck } from 'react-icons/lu';
import ethiopiaHierarchy from '../constants/ethiopiaHierarchy.json';
import { useI18n } from '../i18n';
import './LocationSearchPicker.css';

// Build a clean, structured Ethiopian Administrative Hierarchy Tree
// Level 1: Region / City Admin (ክልል / ከተማ አስተዳደር)
// Level 2: City / Sub-City / Woreda (ከተማ / ክፍለ ከተማ / ወረዳ)
// Level 3: Neighborhood / Village / Kebele (ሰፈር / መንደር / ቀበሌ)
const ethiopianHierarchyTree = ethiopiaHierarchy.map((reg) => {
  const isAddis = reg.id === 'addis_ababa';

  return {
    id: reg.id,
    type: 'region',
    nameEn: reg.nameEn.trim(),
    nameAm: reg.nameAm.trim(),
    subEntities: (reg.woredas || []).map((w) => {
      const isSubcity = isAddis;
      const woredaEn = w.nameEn.trim();
      const woredaAm = w.nameAm.trim();

      const distinctSubs = (w.cities || []).filter((c) => {
        const subAm = (c.nameAm || '').trim();
        const subEn = (c.nameEn || '').trim().toLowerCase();
        return (subAm && subAm !== woredaAm) || (subEn && subEn !== woredaEn.toLowerCase());
      });

      return {
        id: w.id,
        type: isSubcity ? 'subcity' : 'city',
        nameEn: woredaEn,
        nameAm: woredaAm,
        parentRegionEn: reg.nameEn.trim(),
        parentRegionAm: reg.nameAm.trim(),
        neighborhoods: distinctSubs.map((sub) => ({
          id: sub.id,
          type: 'neighborhood',
          nameEn: sub.nameEn.trim(),
          nameAm: sub.nameAm.trim(),
          parentCityEn: woredaEn,
          parentCityAm: woredaAm,
          parentRegionEn: reg.nameEn.trim(),
          parentRegionAm: reg.nameAm.trim(),
        })),
      };
    }),
  };
});

// Pre-index flat entries for instantaneous and flexible typed search
const allIndexedLocations = (() => {
  const list = [];
  const seen = new Set();

  for (const reg of ethiopianHierarchyTree) {
    // 1. Region level
    const regKey = `reg_${reg.id}`;
    if (!seen.has(regKey)) {
      seen.add(regKey);
      list.push({
        id: regKey,
        type: 'region',
        nameEn: reg.nameEn,
        nameAm: reg.nameAm,
        parentEn: '',
        parentAm: '',
        regionEn: reg.nameEn,
        regionAm: reg.nameAm,
      });
    }

    // 2. City / Sub-City level
    for (const city of reg.subEntities) {
      const cityKey = `city_${city.id}`;
      if (!seen.has(cityKey)) {
        seen.add(cityKey);
        list.push({
          id: cityKey,
          type: city.type, // 'subcity' or 'city'
          nameEn: city.nameEn,
          nameAm: city.nameAm,
          parentEn: city.parentRegionEn,
          parentAm: city.parentRegionAm,
          regionEn: city.parentRegionEn,
          regionAm: city.parentRegionAm,
        });
      }

      // 3. Neighborhood / Village level
      for (const neigh of city.neighborhoods) {
        const neighKey = `neigh_${neigh.id}`;
        if (!seen.has(neighKey)) {
          seen.add(neighKey);
          list.push({
            id: neighKey,
            type: 'neighborhood',
            nameEn: neigh.nameEn,
            nameAm: neigh.nameAm,
            parentEn: `${city.nameEn} · ${reg.nameEn}`,
            parentAm: `${city.nameAm} · ${reg.nameAm}`,
            cityEn: city.nameEn,
            cityAm: city.nameAm,
            regionEn: reg.nameEn,
            regionAm: reg.nameAm,
          });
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
  const [expandedRegions, setExpandedRegions] = useState(new Set());
  const [expandedCities, setExpandedCities] = useState(new Set());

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

  // Toggle Region expansion in cascading tree
  const toggleRegion = (regionId, e) => {
    e.stopPropagation();
    setExpandedRegions((prev) => {
      const next = new Set(prev);
      if (next.has(regionId)) {
        next.delete(regionId);
      } else {
        next.add(regionId);
      }
      return next;
    });
  };

  // Toggle City/Sub-City expansion in cascading tree
  const toggleCity = (cityId, e) => {
    e.stopPropagation();
    setExpandedCities((prev) => {
      const next = new Set(prev);
      if (next.has(cityId)) {
        next.delete(cityId);
      } else {
        next.add(cityId);
      }
      return next;
    });
  };

  // Instant typed search
  const searchResults = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return null;

    const matches = [];
    for (const item of allIndexedLocations) {
      const matchNameEn = item.nameEn.toLowerCase().includes(q);
      const matchNameAm = item.nameAm.toLowerCase().includes(q);
      const matchParentEn = (item.parentEn || '').toLowerCase().includes(q);
      const matchParentAm = (item.parentAm || '').toLowerCase().includes(q);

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
          (item.parentEn || '').toLowerCase().startsWith(q) ||
          (item.parentAm || '').toLowerCase().startsWith(q)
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

  const getTypeBadge = (type) => {
    if (type === 'region') {
      return {
        label: language === 'en' ? 'Region' : 'ክልል',
        className: 'badge-region',
      };
    }
    if (type === 'subcity') {
      return {
        label: language === 'en' ? 'Sub-City' : 'ክፍለ ከተማ',
        className: 'badge-subcity',
      };
    }
    if (type === 'neighborhood') {
      return {
        label: language === 'en' ? 'Neighborhood' : 'ሰፈር',
        className: 'badge-neighborhood',
      };
    }
    return {
      label: language === 'en' ? 'City' : 'ከተማ',
      className: 'badge-city',
    };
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
            <div className="location-picker-all-label">
              <LuMapPin size={15} className="location-picker-pin-icon" />
              <span>{t('All Locations')} ({t('ሁሉም ቦታዎች')})</span>
            </div>
            {!value && <LuCheck size={14} className="location-picker-check" />}
          </div>

          <div className="location-picker-divider" />

          {/* Searched Items with Direct Sublocations & Cities */}
          {searchResults ? (
            searchResults.length > 0 ? (
              <div className="location-picker-search-list">
                {searchResults.map((item) => {
                  const primaryName = language === 'en' ? item.nameEn : item.nameAm;
                  const secondaryName = language === 'en' ? item.nameAm : item.nameEn;
                  const parentName = language === 'en' ? item.parentEn : item.parentAm;

                  const isSelected =
                    value.trim().toLowerCase() === item.nameAm.toLowerCase() ||
                    value.trim().toLowerCase() === item.nameEn.toLowerCase();

                  const badge = getTypeBadge(item.type);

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
                          <span className={`location-picker-type-badge ${badge.className}`}>
                            {badge.label}
                          </span>
                        </div>
                        {parentName && (
                          <div className="location-picker-item-meta">
                            {parentName}
                          </div>
                        )}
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
            /* Cascading Hierarchical Tree (Region -> City/Sub-City -> Neighborhood/Village) */
            <div className="location-cascading-tree">
              <div className="cascading-tree-header">
                <span>{language === 'en' ? 'Select or browse by Region' : 'በክልል ይፈልጉ ወይም ይምረጡ'}</span>
              </div>

              {ethiopianHierarchyTree.map((reg) => {
                const regPrimary = language === 'en' ? reg.nameEn : reg.nameAm;
                const regSecondary = language === 'en' ? reg.nameAm : reg.nameEn;
                const isRegionExpanded = expandedRegions.has(reg.id);
                const isRegionSelected =
                  value.trim().toLowerCase() === reg.nameAm.toLowerCase() ||
                  value.trim().toLowerCase() === reg.nameEn.toLowerCase();

                return (
                  <div key={reg.id} className="cascading-region-block">
                    {/* Region Row */}
                    <div
                      className={`cascading-row level-region ${isRegionSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelect(regPrimary)}
                    >
                      <button
                        type="button"
                        className={`cascading-expand-btn ${isRegionExpanded ? 'is-open' : ''}`}
                        onClick={(e) => toggleRegion(reg.id, e)}
                        aria-label={isRegionExpanded ? t('Collapse') : t('Expand')}
                        title={isRegionExpanded ? t('Collapse') : t('Expand')}
                      >
                        {isRegionExpanded ? (
                          <LuChevronDown size={14} />
                        ) : (
                          <LuChevronRight size={14} />
                        )}
                      </button>

                      <div className="cascading-row-info">
                        <span className="cascading-name">{regPrimary}</span>
                        {regSecondary && (
                          <span className="cascading-name-alt">({regSecondary})</span>
                        )}
                        <span className="location-picker-type-badge badge-region">
                          {language === 'en' ? 'Region' : 'ክልል'}
                        </span>
                      </div>

                      {isRegionSelected && (
                        <LuCheck size={14} className="location-picker-check" />
                      )}
                    </div>

                    {/* Expanded Cities / Sub-Cities under this Region */}
                    {isRegionExpanded && (
                      <div className="cascading-sub-entities">
                        {reg.subEntities.map((city) => {
                          const cityPrimary = language === 'en' ? city.nameEn : city.nameAm;
                          const citySecondary = language === 'en' ? city.nameAm : city.nameEn;
                          const hasNeighborhoods = city.neighborhoods.length > 0;
                          const isCityExpanded = expandedCities.has(city.id);
                          const isCitySelected =
                            value.trim().toLowerCase() === city.nameAm.toLowerCase() ||
                            value.trim().toLowerCase() === city.nameEn.toLowerCase();
                          const cityBadge = getTypeBadge(city.type);

                          return (
                            <div key={city.id} className="cascading-city-block">
                              {/* City / Sub-City Row */}
                              <div
                                className={`cascading-row level-city ${
                                  isCitySelected ? 'is-selected' : ''
                                }`}
                                onClick={() => handleSelect(cityPrimary)}
                              >
                                {hasNeighborhoods ? (
                                  <button
                                    type="button"
                                    className={`cascading-expand-btn ${
                                      isCityExpanded ? 'is-open' : ''
                                    }`}
                                    onClick={(e) => toggleCity(city.id, e)}
                                    aria-label={isCityExpanded ? t('Collapse') : t('Expand')}
                                    title={isCityExpanded ? t('Collapse') : t('Expand')}
                                  >
                                    {isCityExpanded ? (
                                      <LuChevronDown size={13} />
                                    ) : (
                                      <LuChevronRight size={13} />
                                    )}
                                  </button>
                                ) : (
                                  <span className="cascading-expand-spacer" />
                                )}

                                <div className="cascading-row-info">
                                  <span className="cascading-name">{cityPrimary}</span>
                                  {citySecondary && (
                                    <span className="cascading-name-alt">
                                      ({citySecondary})
                                    </span>
                                  )}
                                  <span
                                    className={`location-picker-type-badge ${cityBadge.className}`}
                                  >
                                    {cityBadge.label}
                                  </span>
                                </div>

                                {isCitySelected && (
                                  <LuCheck size={14} className="location-picker-check" />
                                )}
                              </div>

                              {/* Expanded Neighborhoods & Villages under this City */}
                              {hasNeighborhoods && isCityExpanded && (
                                <div className="cascading-neighborhoods">
                                  {city.neighborhoods.map((neigh) => {
                                    const neighPrimary =
                                      language === 'en' ? neigh.nameEn : neigh.nameAm;
                                    const neighSecondary =
                                      language === 'en' ? neigh.nameAm : neigh.nameEn;
                                    const isNeighSelected =
                                      value.trim().toLowerCase() ===
                                        neigh.nameAm.toLowerCase() ||
                                      value.trim().toLowerCase() ===
                                        neigh.nameEn.toLowerCase();

                                    return (
                                      <div
                                        key={neigh.id}
                                        className={`cascading-row level-neighborhood ${
                                          isNeighSelected ? 'is-selected' : ''
                                        }`}
                                        onClick={() => handleSelect(neighPrimary)}
                                      >
                                        <span className="cascading-expand-spacer-deep" />
                                        <div className="cascading-row-info">
                                          <span className="cascading-name">
                                            {neighPrimary}
                                          </span>
                                          {neighSecondary && (
                                            <span className="cascading-name-alt">
                                              ({neighSecondary})
                                            </span>
                                          )}
                                          <span className="location-picker-type-badge badge-neighborhood">
                                            {language === 'en' ? 'Neighborhood' : 'ሰፈር'}
                                          </span>
                                        </div>

                                        {isNeighSelected && (
                                          <LuCheck
                                            size={14}
                                            className="location-picker-check"
                                          />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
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
