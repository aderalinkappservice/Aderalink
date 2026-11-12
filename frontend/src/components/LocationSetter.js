import { useState, useEffect, useMemo } from 'react';
import {
  ETHIOPIA_REGIONS,
  DEFAULT_VILLAGES,
  OTHER_OPTION_VALUE,
  getLocalizedName,
  findRegion,
  findCity,
  getNeighborhoodsForCity,
  parseLocationString,
} from '../constants/ethiopiaHierarchy';
import { useI18n } from '../i18n';
import './LocationSetter.css';

export default function LocationSetter({
  value = {},
  onChange,
  disabled = false,
  showSummary = true,
  className = '',
}) {
  const { lang, t } = useI18n();

  // Normalize initial value
  const initialLocation = useMemo(() => {
    if (!value) return { region: '', city: '', neighborhood: '', village: '' };
    if (typeof value === 'string') {
      return parseLocationString(value);
    }
    return {
      region: value.region || '',
      city: value.city || '',
      neighborhood: value.neighborhood || value.zone || '',
      village: value.village || '',
    };
  }, [value]);

  // Find matching initial region & city
  const initialMatchedRegion = useMemo(
    () => findRegion(initialLocation.region),
    [initialLocation.region]
  );
  const initialMatchedCity = useMemo(
    () => findCity(initialMatchedRegion, initialLocation.city),
    [initialMatchedRegion, initialLocation.city]
  );

  // Region State (Heading 1)
  const [selectedRegionId, setSelectedRegionId] = useState(
    initialMatchedRegion
      ? initialMatchedRegion.id
      : initialLocation.region
      ? OTHER_OPTION_VALUE
      : ''
  );
  const [customRegion, setCustomRegion] = useState(
    initialMatchedRegion ? '' : initialLocation.region || ''
  );

  // City State (Heading 2)
  const [selectedCityName, setSelectedCityName] = useState(() => {
    if (initialMatchedCity) return initialMatchedCity.nameAm;
    if (initialLocation.city) return OTHER_OPTION_VALUE;
    return '';
  });
  const [customCity, setCustomCity] = useState(
    initialMatchedCity ? '' : initialLocation.city || ''
  );

  // Active Region & Cities list
  const currentRegion = useMemo(() => {
    if (!selectedRegionId || selectedRegionId === OTHER_OPTION_VALUE) return null;
    return ETHIOPIA_REGIONS.find((r) => r.id === selectedRegionId) || null;
  }, [selectedRegionId]);

  const currentCities = useMemo(() => {
    return currentRegion?.cities || [];
  }, [currentRegion]);

  // Neighborhood State (Heading 3)
  const activeCityNameForNeighborhoods =
    selectedCityName === OTHER_OPTION_VALUE ? customCity : selectedCityName;
  const currentNeighborhoods = useMemo(() => {
    return getNeighborhoodsForCity(activeCityNameForNeighborhoods);
  }, [activeCityNameForNeighborhoods]);

  const [selectedNeighborhood, setSelectedNeighborhood] = useState(() => {
    if (!initialLocation.neighborhood) return '';
    const found = currentNeighborhoods.find(
      (n) =>
        n.am === initialLocation.neighborhood ||
        n.en.toLowerCase() === initialLocation.neighborhood.toLowerCase() ||
        initialLocation.neighborhood.includes(n.am)
    );
    return found ? found.am : OTHER_OPTION_VALUE;
  });
  const [customNeighborhood, setCustomNeighborhood] = useState(() => {
    if (!initialLocation.neighborhood) return '';
    const found = currentNeighborhoods.find(
      (n) =>
        n.am === initialLocation.neighborhood ||
        n.en.toLowerCase() === initialLocation.neighborhood.toLowerCase() ||
        initialLocation.neighborhood.includes(n.am)
    );
    return found ? '' : initialLocation.neighborhood;
  });

  // Village State (Heading 4)
  const [selectedVillage, setSelectedVillage] = useState(() => {
    if (!initialLocation.village) return '';
    const found = DEFAULT_VILLAGES.find(
      (v) =>
        v.am === initialLocation.village ||
        v.en.toLowerCase() === initialLocation.village.toLowerCase() ||
        initialLocation.village.includes(v.am)
    );
    return found ? found.am : OTHER_OPTION_VALUE;
  });
  const [customVillage, setCustomVillage] = useState(() => {
    if (!initialLocation.village) return '';
    const found = DEFAULT_VILLAGES.find(
      (v) =>
        v.am === initialLocation.village ||
        v.en.toLowerCase() === initialLocation.village.toLowerCase() ||
        initialLocation.village.includes(v.am)
    );
    return found ? '' : initialLocation.village;
  });

  // Sync to parent onChange whenever values change
  useEffect(() => {
    if (!onChange) return;

    let regionVal = '';
    if (selectedRegionId === OTHER_OPTION_VALUE) {
      regionVal = customRegion.trim();
    } else if (currentRegion) {
      regionVal = lang === 'en' ? currentRegion.nameEn : currentRegion.nameAm;
    }

    let cityVal = '';
    if (selectedCityName === OTHER_OPTION_VALUE) {
      cityVal = customCity.trim();
    } else if (selectedCityName && currentRegion) {
      const found = currentCities.find((c) => c.nameAm === selectedCityName);
      if (found) {
        cityVal = lang === 'en' ? found.nameEn : found.nameAm;
      } else {
        cityVal = selectedCityName;
      }
    }

    let neighborhoodVal = '';
    if (selectedNeighborhood === OTHER_OPTION_VALUE) {
      neighborhoodVal = customNeighborhood.trim();
    } else if (selectedNeighborhood) {
      const found = currentNeighborhoods.find((n) => n.am === selectedNeighborhood);
      if (found) {
        neighborhoodVal = lang === 'en' ? found.en : found.am;
      } else {
        neighborhoodVal = selectedNeighborhood;
      }
    }

    let villageVal = '';
    if (selectedVillage === OTHER_OPTION_VALUE) {
      villageVal = customVillage.trim();
    } else if (selectedVillage) {
      const found = DEFAULT_VILLAGES.find((v) => v.am === selectedVillage);
      if (found) {
        villageVal = lang === 'en' ? found.en : found.am;
      } else {
        villageVal = selectedVillage;
      }
    }

    // Standard hierarchy display: [Village, Neighborhood, City, Region] (omits empty levels)
    const formatted = [villageVal, neighborhoodVal, cityVal, regionVal]
      .filter((part) => Boolean(part && part.trim()))
      .join(', ');

    onChange({
      region: regionVal,
      city: cityVal,
      neighborhood: neighborhoodVal,
      village: villageVal,
      formatted,
    });
  }, [
    selectedRegionId,
    customRegion,
    currentRegion,
    selectedCityName,
    customCity,
    currentCities,
    selectedNeighborhood,
    customNeighborhood,
    currentNeighborhoods,
    selectedVillage,
    customVillage,
    lang,
    onChange,
  ]);

  // Handlers
  const handleRegionChange = (e) => {
    const val = e.target.value;
    setSelectedRegionId(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomRegion('');
    }
    // Reset lower levels
    setSelectedCityName('');
    setCustomCity('');
    setSelectedNeighborhood('');
    setCustomNeighborhood('');
    setSelectedVillage('');
    setCustomVillage('');
  };

  const handleCityChange = (e) => {
    const val = e.target.value;
    setSelectedCityName(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomCity('');
    }
    // Reset lower levels
    setSelectedNeighborhood('');
    setCustomNeighborhood('');
    setSelectedVillage('');
    setCustomVillage('');
  };

  const handleNeighborhoodChange = (e) => {
    const val = e.target.value;
    setSelectedNeighborhood(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomNeighborhood('');
    }
    // Reset village
    setSelectedVillage('');
    setCustomVillage('');
  };

  const handleVillageChange = (e) => {
    const val = e.target.value;
    setSelectedVillage(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomVillage('');
    }
  };

  // Display strings for summary
  const activeRegionDisplay =
    selectedRegionId === OTHER_OPTION_VALUE
      ? customRegion
      : currentRegion
      ? getLocalizedName(currentRegion, lang)
      : '';

  const activeCityDisplay =
    selectedCityName === OTHER_OPTION_VALUE
      ? customCity
      : selectedCityName
      ? (() => {
          const found = currentCities.find((c) => c.nameAm === selectedCityName);
          return found ? getLocalizedName(found, lang) : selectedCityName;
        })()
      : '';

  const activeNeighborhoodDisplay =
    selectedNeighborhood === OTHER_OPTION_VALUE
      ? customNeighborhood
      : selectedNeighborhood
      ? (() => {
          const found = currentNeighborhoods.find((n) => n.am === selectedNeighborhood);
          return found ? getLocalizedName(found, lang) : selectedNeighborhood;
        })()
      : '';

  const activeVillageDisplay =
    selectedVillage === OTHER_OPTION_VALUE
      ? customVillage
      : selectedVillage
      ? (() => {
          const found = DEFAULT_VILLAGES.find((v) => v.am === selectedVillage);
          return found ? getLocalizedName(found, lang) : selectedVillage;
        })()
      : '';

  const summaryString = [
    activeVillageDisplay,
    activeNeighborhoodDisplay,
    activeCityDisplay,
    activeRegionDisplay,
  ]
    .filter(Boolean)
    .join(', ');

  const hasPredefinedNeighborhoods = currentNeighborhoods.length > 0;

  return (
    <div className={`location-setter-container ${className}`}>
      <div className="location-setter-row">
        {/* Column 1: Heading 1 - Region (ክልል) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-region-select">
            <span className="location-heading-title">{t('Region')}</span>
            <span className="location-heading-sub">({t('ክልል')})</span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-region-select"
              className="location-setter-select"
              value={selectedRegionId}
              onChange={handleRegionChange}
              disabled={disabled}
            >
              <option value="">-- {t('Select Region')} --</option>
              {ETHIOPIA_REGIONS.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {getLocalizedName(reg, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                {t('Other')} ({t('ሌላ ክልል')})
              </option>
            </select>
          </div>

          {selectedRegionId === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter Region name')}
              value={customRegion}
              onChange={(e) => setCustomRegion(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>

        {/* Column 2: Heading 2 - City / Town (ከተማ) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-city-select">
            <span className="location-heading-title">{t('City / Town')}</span>
            <span className="location-heading-sub">({t('ከተማ')})</span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-city-select"
              className="location-setter-select"
              value={selectedCityName}
              onChange={handleCityChange}
              disabled={disabled || (!selectedRegionId && !customRegion)}
            >
              <option value="">
                {!selectedRegionId && !customRegion
                  ? `-- ${t('Select Region first')} --`
                  : `-- ${t('Select City / Town')} --`}
              </option>
              {currentCities.map((c) => (
                <option key={c.id} value={c.nameAm}>
                  {getLocalizedName(c, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                {t('Other')} ({t('ሌላ ከተማ')})
              </option>
            </select>
          </div>

          {selectedCityName === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter City or Town name')}
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>

        {/* Column 3: Heading 3 - Neighborhood (ሰፈር) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-neighborhood-select">
            <span className="location-heading-title">{t('Neighborhood')}</span>
            <span className="location-heading-sub">
              ({hasPredefinedNeighborhoods ? t('ሰፈር') : t('ከተፈለገ / ሰፈር')})
            </span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-neighborhood-select"
              className="location-setter-select"
              value={selectedNeighborhood}
              onChange={handleNeighborhoodChange}
              disabled={
                disabled ||
                (!selectedCityName && !customCity)
              }
            >
              <option value="">
                {!selectedCityName && !customCity
                  ? `-- ${t('Select City / Town first')} --`
                  : hasPredefinedNeighborhoods
                  ? `-- ${t('Select Neighborhood (Optional)')} --`
                  : `-- ${t('No Neighborhood / None (ሰፈር የለም)')} --`}
              </option>
              {currentNeighborhoods.map((n, idx) => (
                <option key={idx} value={n.am}>
                  {getLocalizedName(n, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                {t('Other')} ({t('ሌላ ሰፈር')})
              </option>
            </select>
          </div>

          {selectedNeighborhood === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter Neighborhood name')}
              value={customNeighborhood}
              onChange={(e) => setCustomNeighborhood(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>

        {/* Column 4: Heading 4 - Village (መንደር) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-village-select">
            <span className="location-heading-title">{t('Village')}</span>
            <span className="location-heading-sub">({t('ከተፈለገ / መንደር')})</span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-village-select"
              className="location-setter-select"
              value={selectedVillage}
              onChange={handleVillageChange}
              disabled={disabled || (!selectedCityName && !customCity)}
            >
              <option value="">
                {!selectedCityName && !customCity
                  ? `-- ${t('Select City / Town first')} --`
                  : `-- ${t('No Village / None (መንደር የለም)')} --`}
              </option>
              {DEFAULT_VILLAGES.map((v, idx) => (
                <option key={idx} value={v.am}>
                  {getLocalizedName(v, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                {t('Other')} ({t('ሌላ መንደር')})
              </option>
            </select>
          </div>

          {selectedVillage === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter Village name')}
              value={customVillage}
              onChange={(e) => setCustomVillage(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>
      </div>

      {showSummary && summaryString && (
        <div className="location-setter-summary">
          <span className="location-summary-badge">{t('Selected Location')}:</span>
          <span className="location-summary-text">{summaryString}</span>
        </div>
      )}
    </div>
  );
}
