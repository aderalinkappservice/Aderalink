import ethiopiaHierarchyData from './ethiopiaHierarchy.json';
import { regionalLocations } from './locationOptions';

export const OTHER_OPTION_VALUE = '__other__';

function slugify(text) {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '_');
}

/**
 * 14 Ethiopian Administrative Regions built from official ethiopiaHierarchy.json
 * Hierarchy structure:
 * Level 1: Region (e.g. 1 ትግራይ ክልል / Tigray Region)
 * Level 2: City / Town / Administration (e.g. 1.1 Shire, 1.2 Shiraro, 1.5 Axum, 1.6 Adigrat...)
 * Level 3: Neighborhood / ሰፈር (e.g. 1.5.1 Hawelti, 1.5.2 Kindya, 1.5.3 Hayelom, 1.5.4 Meabel under 1.5 Axum)
 *          Cities like 1.1, 1.2, 1.3, 1.4 have no sub-neighborhoods and leave this blank.
 * Level 4: Village / መንደር (left blank when none exists)
 */
export const ETHIOPIA_REGIONS = ethiopiaHierarchyData.map((reg) => {
  const cities = (reg.woredas || []).map((w) => {
    // Determine if woreda has distinct sub-neighborhoods
    const isSingleSelf =
      w.cities &&
      w.cities.length === 1 &&
      (w.cities[0].nameAm.trim() === w.nameAm.trim() ||
        w.cities[0].nameEn.trim().toLowerCase() === w.nameEn.trim().toLowerCase());

    const neighborhoods = isSingleSelf || !w.cities
      ? []
      : w.cities.map((c) => ({
          id: c.id,
          nameAm: c.nameAm.trim(),
          nameEn: c.nameEn.trim(),
        }));

    return {
      id: w.id || slugify(w.nameEn),
      subNumber: w.subNumber || '',
      nameAm: w.nameAm.trim(),
      nameEn: w.nameEn.trim(),
      neighborhoods,
    };
  });

  // Also include any supplemental towns from regionalLocations for completeness
  const matchingRegOptions = regionalLocations.find(
    (r) =>
      r.regionAm.trim() === reg.nameAm.trim() ||
      r.regionEn.trim().toLowerCase() === reg.nameEn.trim().toLowerCase()
  );

  if (matchingRegOptions && Array.isArray(matchingRegOptions.cities)) {
    matchingRegOptions.cities.forEach((c) => {
      const exists = cities.some(
        (existing) =>
          existing.nameAm === c.am.trim() ||
          existing.nameEn.toLowerCase() === c.en.trim().toLowerCase()
      );
      if (!exists) {
        cities.push({
          id: `${reg.id}_${slugify(c.en)}`,
          subNumber: '',
          nameAm: c.am.trim(),
          nameEn: c.en.trim(),
          neighborhoods: [],
        });
      }
    });
  }

  return {
    id: reg.id || slugify(reg.nameEn),
    index: reg.index,
    nameAm: reg.nameAm.trim(),
    nameEn: reg.nameEn.trim(),
    cities,
  };
});

/**
 * Returns localized name for an item or string
 */
export function getLocalizedName(item, lang = 'am') {
  if (!item) return '';
  if (typeof item === 'string') {
    const match = item.match(/^(.*?)\s*\((.*?)\)$/);
    if (match) {
      return lang === 'en' ? match[2].trim() : match[1].trim();
    }
    return item;
  }
  return lang === 'en' ? item.nameEn || item.en || item.nameAm : item.nameAm || item.am || item.nameEn;
}

/**
 * Finds a region by ID, Amharic name, or English name
 */
export function findRegion(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  return (
    ETHIOPIA_REGIONS.find((r) => {
      const idMatch = r.id.toLowerCase() === q;
      const enMatch =
        r.nameEn.toLowerCase() === q ||
        r.nameEn.toLowerCase().includes(q) ||
        q.includes(r.nameEn.toLowerCase());
      const amMatch =
        r.nameAm.toLowerCase() === q ||
        r.nameAm.includes(query) ||
        query.includes(r.nameAm);
      return idMatch || enMatch || amMatch;
    }) || null
  );
}

/**
 * Finds a city within a region or globally
 */
export function findCity(region, query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();

  const cityPool =
    region && region.cities ? region.cities : ETHIOPIA_REGIONS.flatMap((r) => r.cities);
  return (
    cityPool.find((c) => {
      const idMatch = c.id && c.id.toLowerCase() === q;
      const subMatch = c.subNumber && c.subNumber.toLowerCase() === q;
      const amMatch = c.nameAm.toLowerCase() === q || c.nameAm === query;
      const enMatch = c.nameEn.toLowerCase() === q;
      return idMatch || subMatch || amMatch || enMatch;
    }) || null
  );
}

/**
 * Retrieves neighborhoods for a given city object or name
 * If the city has sub-items (e.g. 1.5 Axum -> 1.5.1 Hawelti, 1.5.2 Kindya...), returns them.
 * If the city has no sub-items (e.g. 1.1 Shire, 1.2 Shiraro, 1.3 Abi Adi, 1.4 Adwa...), returns [].
 */
export function getNeighborhoodsForCity(region, cityIdentifier) {
  if (!cityIdentifier) return [];

  let matchedCity = null;
  if (typeof cityIdentifier === 'object' && cityIdentifier !== null) {
    if (Array.isArray(cityIdentifier.neighborhoods)) {
      return cityIdentifier.neighborhoods;
    }
    matchedCity = cityIdentifier;
  } else {
    matchedCity = findCity(region, cityIdentifier);
  }

  if (matchedCity && Array.isArray(matchedCity.neighborhoods)) {
    return matchedCity.neighborhoods;
  }

  return [];
}

/**
 * Parses a comma-separated location string into a 4-tier location object:
 * [village, neighborhood, city, region] or [neighborhood, city, region] or [city, region]
 */
export function parseLocationString(str) {
  if (!str || typeof str !== 'string') {
    return { region: '', city: '', neighborhood: '', village: '' };
  }

  const parts = str.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 4) {
    return {
      village: parts[0],
      neighborhood: parts[1],
      city: parts[2],
      region: parts[3],
    };
  } else if (parts.length === 3) {
    return {
      village: '',
      neighborhood: parts[0],
      city: parts[1],
      region: parts[2],
    };
  } else if (parts.length === 2) {
    return {
      village: '',
      neighborhood: '',
      city: parts[0],
      region: parts[1],
    };
  } else if (parts.length === 1) {
    const matchedRegion = ETHIOPIA_REGIONS.find((r) =>
      r.cities.some((c) => c.nameAm === parts[0] || c.nameEn.toLowerCase() === parts[0].toLowerCase())
    );
    return {
      village: '',
      neighborhood: '',
      city: parts[0],
      region: matchedRegion ? matchedRegion.nameAm : '',
    };
  }

  return { region: '', city: '', neighborhood: '', village: '' };
}

/**
 * Formats a location object into a clean display string:
 * [village, neighborhood, city, region].filter(Boolean).join(', ')
 * If village is blank and neighborhood is blank:
 * returns "city, region" (e.g. "ሽሬ እንዳሥላሴ, ትግራይ ክልል")
 * If neighborhood exists:
 * returns "neighborhood, city, region" (e.g. "ሓወልቲ, ኣኽሱም, ትግራይ ክልል")
 */
export function formatLocationDisplay(location, lang = 'am') {
  if (!location) return '';
  if (typeof location === 'string') return location;

  const { village, neighborhood, city, region, formatted } = location;
  if (formatted && formatted.includes(',')) return formatted;

  const parts = [village, neighborhood, city, region]
    .map((p) => (p && typeof p === 'object' ? getLocalizedName(p, lang) : p))
    .filter((p) => Boolean(p && String(p).trim()));

  return parts.join(', ');
}
