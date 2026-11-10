import { useState, useEffect, useMemo } from 'react';
import {
  ETHIOPIA_REGIONS,
  OTHER_OPTION_VALUE,
  getLocalizedName,
  findRegion,
  findWoreda,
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
    if (!value) return { region: '', zone: '', city: '' };
    if (typeof value === 'string') {
      const parts = value.split(',').map((p) => p.trim());
      if (parts.length >= 3) {
        return { city: parts[0], zone: parts[1], region: parts[2] };
      }
      return { city: value, zone: '', region: '' };
    }
    return {
      region: value.region || '',
      zone: value.zone || '',
      city: value.city || '',
    };
  }, [value]);

  // Find matching matched items in hierarchy
  const initialMatchedRegion = useMemo(
    () => findRegion(initialLocation.region),
    [initialLocation.region]
  );
  const initialMatchedWoreda = useMemo(
    () => findWoreda(initialMatchedRegion, initialLocation.zone),
    [initialMatchedRegion, initialLocation.zone]
  );

  // Region State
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

  // Woreda / Zone State
  const [selectedWoredaId, setSelectedWoredaId] = useState(
    initialMatchedWoreda
      ? initialMatchedWoreda.id
      : initialLocation.zone
      ? OTHER_OPTION_VALUE
      : ''
  );
  const [customZone, setCustomZone] = useState(
    initialMatchedWoreda ? '' : initialLocation.zone || ''
  );

  // City State
  const [selectedCityName, setSelectedCityName] = useState(() => {
    if (!initialLocation.city) return '';
    if (initialMatchedWoreda) {
      const foundCity = initialMatchedWoreda.cities.find(
        (c) =>
          c.nameAm.toLowerCase() === initialLocation.city.toLowerCase() ||
          c.nameEn.toLowerCase() === initialLocation.city.toLowerCase()
      );
      if (foundCity) return foundCity.nameAm;
    }
    return OTHER_OPTION_VALUE;
  });
  const [customCity, setCustomCity] = useState(() => {
    if (!initialLocation.city) return '';
    if (initialMatchedWoreda) {
      const foundCity = initialMatchedWoreda.cities.find(
        (c) =>
          c.nameAm.toLowerCase() === initialLocation.city.toLowerCase() ||
          c.nameEn.toLowerCase() === initialLocation.city.toLowerCase()
      );
      if (foundCity) return '';
    }
    return initialLocation.city;
  });

  // Current active region & woredas list
  const currentRegion = useMemo(() => {
    if (!selectedRegionId || selectedRegionId === OTHER_OPTION_VALUE) return null;
    return ETHIOPIA_REGIONS.find((r) => r.id === selectedRegionId) || null;
  }, [selectedRegionId]);

  const currentWoredas = useMemo(() => {
    return currentRegion?.woredas || [];
  }, [currentRegion]);

  // Current active woreda & cities list
  const currentWoreda = useMemo(() => {
    if (!selectedWoredaId || selectedWoredaId === OTHER_OPTION_VALUE) return null;
    return currentWoredas.find((w) => w.id === selectedWoredaId) || null;
  }, [selectedWoredaId, currentWoredas]);

  const currentCities = useMemo(() => {
    return currentWoreda?.cities || [];
  }, [currentWoreda]);

  // Sync to parent onChange whenever values change
  useEffect(() => {
    if (!onChange) return;

    let regionVal = '';
    if (selectedRegionId === OTHER_OPTION_VALUE) {
      regionVal = customRegion.trim();
    } else if (currentRegion) {
      regionVal = lang === 'en' ? currentRegion.nameEn : currentRegion.nameAm;
    }

    let zoneVal = '';
    if (selectedWoredaId === OTHER_OPTION_VALUE) {
      zoneVal = customZone.trim();
    } else if (currentWoreda) {
      zoneVal = lang === 'en' ? currentWoreda.nameEn : currentWoreda.nameAm;
    }

    let cityVal = '';
    if (selectedCityName === OTHER_OPTION_VALUE) {
      cityVal = customCity.trim();
    } else if (selectedCityName && currentWoreda) {
      const found = currentWoreda.cities.find((c) => c.nameAm === selectedCityName);
      if (found) {
        cityVal = lang === 'en' ? found.nameEn : found.nameAm;
      } else {
        cityVal = selectedCityName;
      }
    }

    const formatted = [cityVal, zoneVal, regionVal]
      .filter((part) => Boolean(part && part.trim()))
      .join(', ');

    onChange({
      region: regionVal,
      zone: zoneVal,
      city: cityVal,
      formatted,
    });
  }, [
    selectedRegionId,
    customRegion,
    currentRegion,
    selectedWoredaId,
    customZone,
    currentWoreda,
    selectedCityName,
    customCity,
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
    setSelectedWoredaId('');
    setCustomZone('');
    setSelectedCityName('');
    setCustomCity('');
  };

  const handleWoredaChange = (e) => {
    const val = e.target.value;
    setSelectedWoredaId(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomZone('');
    }
    // Reset city level
    setSelectedCityName('');
    setCustomCity('');
  };

  const handleCityChange = (e) => {
    const val = e.target.value;
    setSelectedCityName(val);
    if (val !== OTHER_OPTION_VALUE) {
      setCustomCity('');
    }
  };

  // Formatted preview string
  const activeRegionDisplay =
    selectedRegionId === OTHER_OPTION_VALUE
      ? customRegion
      : currentRegion
      ? getLocalizedName(currentRegion, lang)
      : '';

  const activeZoneDisplay =
    selectedWoredaId === OTHER_OPTION_VALUE
      ? customZone
      : currentWoreda
      ? getLocalizedName(currentWoreda, lang)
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

  const summaryString = [activeCityDisplay, activeZoneDisplay, activeRegionDisplay]
    .filter(Boolean)
    .join(', ');

  return (
    <div className={`location-setter-container ${className}`}>
      <div className="location-setter-row">
        {/* Column 1: Heading 1 - Region (ክልል) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-region-select">
            <span className="location-heading-level">1</span>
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
                  {reg.index}. {getLocalizedName(reg, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                ✨ {t('Other')} ({t('ሌላ ክልል')})
              </option>
            </select>
          </div>

          {selectedRegionId === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter Region name (የክልሉን ስም ያስገቡ)')}
              value={customRegion}
              onChange={(e) => setCustomRegion(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>

        {/* Column 2: Heading 2 with sub-numbering - Woreda / Zone (ወረዳ / ዞን) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-woreda-select">
            <span className="location-heading-level">2</span>
            <span className="location-heading-title">{t('Woreda / Zone')}</span>
            <span className="location-heading-sub">({t('ወረዳ / ዞን')})</span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-woreda-select"
              className="location-setter-select"
              value={selectedWoredaId}
              onChange={handleWoredaChange}
              disabled={disabled || (!selectedRegionId && !customRegion)}
            >
              <option value="">
                {!selectedRegionId
                  ? `-- ${t('Select Region first')} --`
                  : `-- ${t('Select Woreda / Zone')} --`}
              </option>
              {currentWoredas.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.subNumber} {getLocalizedName(w, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                ✨ {t('Other')} ({t('ሌላ ወረዳ / ዞን')})
              </option>
            </select>
          </div>

          {selectedWoredaId === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter Woreda or Zone (የወረዳውን ወይም ዞኑን ስም ያስገቡ)')}
              value={customZone}
              onChange={(e) => setCustomZone(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>

        {/* Column 3: Heading 3 - City / Sub-city / Kebele (ከተማ / አካባቢ) */}
        <div className="location-setter-col">
          <label className="location-setter-label" htmlFor="location-city-select">
            <span className="location-heading-level">3</span>
            <span className="location-heading-title">{t('City')}</span>
            <span className="location-heading-sub">({t('ከተማ / ቀበሌ')})</span>
          </label>
          <div className="location-setter-select-wrap">
            <select
              id="location-city-select"
              className="location-setter-select"
              value={selectedCityName}
              onChange={handleCityChange}
              disabled={
                disabled ||
                (!selectedWoredaId && !customZone) ||
                (selectedWoredaId === OTHER_OPTION_VALUE && !customZone)
              }
            >
              <option value="">
                {!selectedWoredaId && !customZone
                  ? `-- ${t('Select Woreda first')} --`
                  : `-- ${t('Select City')} --`}
              </option>
              {currentCities.map((c) => (
                <option key={c.id} value={c.nameAm}>
                  {getLocalizedName(c, lang)}
                </option>
              ))}
              <option value={OTHER_OPTION_VALUE}>
                ✨ {t('Other')} ({t('ሌላ ከተማ / አካባቢ')})
              </option>
            </select>
          </div>

          {selectedCityName === OTHER_OPTION_VALUE && (
            <input
              type="text"
              className="location-setter-input"
              placeholder={t('Enter City or Kebele (የከተማውን ወይም የቀበሌውን ስም ያስገቡ)')}
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              disabled={disabled}
              autoFocus
            />
          )}
        </div>
      </div>

      {showSummary && summaryString && (
        <div className="location-setter-summary">
          <span className="location-summary-badge">📍 {t('Selected Location')}:</span>
          <span className="location-summary-text">{summaryString}</span>
        </div>
      )}
    </div>
  );
}
