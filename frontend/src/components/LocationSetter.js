import { useState, useEffect, useMemo, useRef } from 'react';
import { LuMapPin } from 'react-icons/lu';
import LuxurySelect from './LuxurySelect';
import {
  ETHIOPIA_REGIONS,
  OTHER_OPTION_VALUE,
  getLocalizedName,
  findRegion,
  findCity,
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
  const { language, lang = language, t } = useI18n();

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const lastEmittedKeyRef = useRef(null);
  const isInitialMountRef = useRef(true);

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

  // Active Region & Cities list
  const currentRegion = useMemo(() => {
    if (!selectedRegionId || selectedRegionId === OTHER_OPTION_VALUE) return null;
    return ETHIOPIA_REGIONS.find((r) => r.id === selectedRegionId) || null;
  }, [selectedRegionId]);

  const currentCities = useMemo(() => {
    return currentRegion?.cities || [];
  }, [currentRegion]);

  // City State (Heading 2)
  const [selectedCityName, setSelectedCityName] = useState(() => {
    if (initialMatchedCity) return initialMatchedCity.nameAm;
    if (initialLocation.city) return OTHER_OPTION_VALUE;
    return '';
  });
  const [customCity, setCustomCity] = useState(
    initialMatchedCity ? '' : initialLocation.city || ''
  );

  // Current selected city object
  const currentCity = useMemo(() => {
    if (!selectedCityName || selectedCityName === OTHER_OPTION_VALUE) return null;
    return (
      currentCities.find(
        (c) =>
          c.nameAm === selectedCityName ||
          c.nameEn.toLowerCase() === selectedCityName.toLowerCase() ||
          c.id === selectedCityName
      ) || null
    );
  }, [selectedCityName, currentCities]);

  // Neighborhoods under this city (Heading 3)
  const currentNeighborhoods = useMemo(() => {
    return currentCity?.neighborhoods || [];
  }, [currentCity]);

  const [selectedNeighborhood, setSelectedNeighborhood] = useState(() => {
    if (!initialLocation.neighborhood) return '';
    const found = currentNeighborhoods.find(
      (n) =>
        n.nameAm === initialLocation.neighborhood ||
        n.nameEn.toLowerCase() === initialLocation.neighborhood.toLowerCase() ||
        initialLocation.neighborhood.includes(n.nameAm)
    );
    return found ? found.nameAm : OTHER_OPTION_VALUE;
  });
  const [customNeighborhood, setCustomNeighborhood] = useState(() => {
    if (!initialLocation.neighborhood) return '';
    const found = currentNeighborhoods.find(
      (n) =>
        n.nameAm === initialLocation.neighborhood ||
        n.nameEn.toLowerCase() === initialLocation.neighborhood.toLowerCase() ||
        initialLocation.neighborhood.includes(n.nameAm)
    );
    return found ? '' : initialLocation.neighborhood;
  });

  // Village State (Heading 4) - Optional / Blank when none exists
  const [selectedVillage, setSelectedVillage] = useState(initialLocation.village || '');
  const [customVillage, setCustomVillage] = useState(initialLocation.village || '');

  // Sync to parent onChange whenever values change
  useEffect(() => {
    let regionVal = '';
    if (selectedRegionId === OTHER_OPTION_VALUE) {
      regionVal = customRegion.trim();
    } else if (currentRegion) {
      regionVal = lang === 'en' ? currentRegion.nameEn : currentRegion.nameAm;
    }

    let cityVal = '';
    if (selectedCityName === OTHER_OPTION_VALUE) {
      cityVal = customCity.trim();
    } else if (selectedCityName && currentCity) {
      cityVal = lang === 'en' ? currentCity.nameEn : currentCity.nameAm;
    } else if (selectedCityName) {
      cityVal = selectedCityName;
    }

    let neighborhoodVal = '';
    if (selectedNeighborhood === OTHER_OPTION_VALUE) {
      neighborhoodVal = customNeighborhood.trim();
    } else if (selectedNeighborhood && currentNeighborhoods.length > 0) {
      const found = currentNeighborhoods.find(
        (n) => n.nameAm === selectedNeighborhood || n.id === selectedNeighborhood
      );
      if (found) {
        neighborhoodVal = lang === 'en' ? found.nameEn : found.nameAm;
      } else {
        neighborhoodVal = selectedNeighborhood;
      }
    }

    let villageVal = '';
    if (selectedVillage === OTHER_OPTION_VALUE) {
      villageVal = customVillage.trim();
    } else if (selectedVillage) {
      villageVal = selectedVillage.trim();
    }

    // Standard hierarchy display: [Village, Neighborhood, City, Region] (omits empty levels)
    const formatted = [villageVal, neighborhoodVal, cityVal, regionVal]
      .filter((part) => Boolean(part && part.trim()))
      .join(', ');

    const key = `${regionVal}|${cityVal}|${neighborhoodVal}|${villageVal}|${formatted}`;

    // Skip redundant emissions
    if (lastEmittedKeyRef.current === key) return;
    lastEmittedKeyRef.current = key;

    // On initial mount, if nothing is selected and parent gave an existing value, don't overwrite with empty
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (!formatted && (value?.formatted || (typeof value === 'string' && value))) {
        return;
      }
    }

    onChangeRef.current?.({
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
    currentCity,
    selectedNeighborhood,
    customNeighborhood,
    currentNeighborhoods,
    selectedVillage,
    customVillage,
    lang,
    value,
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
  };

  const handleVillageChange = (e) => {
    const val = e.target.value;
    setSelectedVillage(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomVillage('');
    }
  };

  const hasPredefinedNeighborhoods = currentNeighborhoods.length > 0;

  // Options for LuxurySelect Pickers
  const regionOptions = useMemo(() => {
    return [
      { value: '', label: `-- ${t('Select Region')} --` },
      ...ETHIOPIA_REGIONS.map((reg) => ({
        value: reg.id,
        label: getLocalizedName(reg, lang),
        searchTerms: `${reg.nameEn} ${reg.nameAm}`,
      })),
      { value: OTHER_OPTION_VALUE, label: `${t('Other')} (${t('ሌላ ክልል')})` },
    ];
  }, [lang, t]);

  const cityOptions = useMemo(() => {
    const defaultPlaceholder =
      !selectedRegionId && !customRegion
        ? `-- ${t('Select Region first')} --`
        : `-- ${t('Select City / Town')} --`;

    return [
      { value: '', label: defaultPlaceholder },
      ...currentCities.map((c) => ({
        value: c.nameAm,
        label: getLocalizedName(c, lang),
        searchTerms: `${c.nameEn} ${c.nameAm}`,
      })),
      { value: OTHER_OPTION_VALUE, label: `${t('Other')} (${t('ሌላ ከተማ')})` },
    ];
  }, [currentCities, selectedRegionId, customRegion, lang, t]);

  const neighborhoodOptions = useMemo(() => {
    const defaultPlaceholder =
      !selectedCityName && !customCity
        ? `-- ${t('Select City / Town first')} --`
        : hasPredefinedNeighborhoods
        ? `-- ${t('Select Neighborhood (Optional)')} --`
        : `-- ${t('No Neighborhood / None (ሰፈር የለም)')} --`;

    return [
      { value: '', label: defaultPlaceholder },
      ...currentNeighborhoods.map((n, idx) => ({
        value: n.nameAm,
        label: getLocalizedName(n, lang),
        searchTerms: `${n.nameEn} ${n.nameAm}`,
      })),
      { value: OTHER_OPTION_VALUE, label: `${t('Other')} (${t('ሌላ ሰፈር')})` },
    ];
  }, [
    currentNeighborhoods,
    hasPredefinedNeighborhoods,
    selectedCityName,
    customCity,
    lang,
    t,
  ]);

  const villageOptions = useMemo(() => {
    const defaultPlaceholder =
      !selectedCityName && !customCity
        ? `-- ${t('Select City / Town first')} --`
        : `-- ${t('No Village / None (መንደር የለም)')} --`;

    return [
      { value: '', label: defaultPlaceholder },
      { value: OTHER_OPTION_VALUE, label: `${t('Other')} (${t('ሌላ መንደር')})` },
    ];
  }, [selectedCityName, customCity, t]);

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
      : currentCity
      ? getLocalizedName(currentCity, lang)
      : selectedCityName || '';

  const activeNeighborhoodDisplay =
    selectedNeighborhood === OTHER_OPTION_VALUE
      ? customNeighborhood
      : selectedNeighborhood
      ? (() => {
          const found = currentNeighborhoods.find((n) => n.nameAm === selectedNeighborhood);
          return found ? getLocalizedName(found, lang) : selectedNeighborhood;
        })()
      : '';

  const activeVillageDisplay =
    selectedVillage === OTHER_OPTION_VALUE ? customVillage : selectedVillage || '';

  const summaryString = [
    activeVillageDisplay,
    activeNeighborhoodDisplay,
    activeCityDisplay,
    activeRegionDisplay,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className={`location-setter-container ${className}`}>
      <div className="location-setter-row">
        {/* Column 1: Heading 1 - Region (ክልል) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-region-select">
            <span className="location-heading-title">{t('Region')}</span>
            <span className="location-heading-sub">({t('ክልል')})</span>
          </label>
          <LuxurySelect
            id="location-region-select"
            value={selectedRegionId}
            onChange={handleRegionChange}
            options={regionOptions}
            disabled={disabled}
            placeholder={`-- ${t('Select Region')} --`}
            searchPlaceholder={t('Search region...')}
            noResultsText={t('No region found')}
          />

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
          <LuxurySelect
            id="location-city-select"
            value={selectedCityName}
            onChange={handleCityChange}
            options={cityOptions}
            disabled={disabled || (!selectedRegionId && !customRegion)}
            placeholder={
              !selectedRegionId && !customRegion
                ? `-- ${t('Select Region first')} --`
                : `-- ${t('Select City / Town')} --`
            }
            searchPlaceholder={t('Search city / town...')}
            noResultsText={t('No city found')}
          />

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
          <LuxurySelect
            id="location-neighborhood-select"
            value={selectedNeighborhood}
            onChange={handleNeighborhoodChange}
            options={neighborhoodOptions}
            disabled={disabled || (!selectedCityName && !customCity)}
            placeholder={
              !selectedCityName && !customCity
                ? `-- ${t('Select City / Town first')} --`
                : hasPredefinedNeighborhoods
                ? `-- ${t('Select Neighborhood (Optional)')} --`
                : `-- ${t('No Neighborhood / None (ሰፈር የለም)')} --`
            }
            searchPlaceholder={t('Search neighborhood...')}
            noResultsText={t('No neighborhood found')}
          />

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
          <LuxurySelect
            id="location-village-select"
            value={selectedVillage}
            onChange={handleVillageChange}
            options={villageOptions}
            disabled={disabled || (!selectedCityName && !customCity)}
            placeholder={
              !selectedCityName && !customCity
                ? `-- ${t('Select City / Town first')} --`
                : `-- ${t('No Village / None (መንደር የለም)')} --`
            }
            enableSearch={false}
          />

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
          <LuMapPin className="location-summary-icon" size={16} />
          <span className="location-summary-badge">{t('Selected Location')}:</span>
          <span className="location-summary-text">{summaryString}</span>
        </div>
      )}
    </div>
  );
}
