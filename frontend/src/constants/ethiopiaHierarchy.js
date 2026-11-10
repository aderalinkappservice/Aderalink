import ethiopiaHierarchyData from './ethiopiaHierarchy.json';

export const ETHIOPIA_REGIONS = ethiopiaHierarchyData;
export const OTHER_OPTION_VALUE = '__other__';

/**
 * Returns localized name for a region, woreda, or city item
 */
export function getLocalizedName(item, lang = 'am') {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return lang === 'am' ? item.nameAm || item.nameEn : item.nameEn || item.nameAm;
}

/**
 * Finds a region by ID or Amharic/English name
 */
export function findRegion(query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  return (
    ETHIOPIA_REGIONS.find(
      (r) =>
        r.id.toLowerCase() === q ||
        r.nameAm.toLowerCase() === q ||
        r.nameEn.toLowerCase() === q
    ) || null
  );
}

/**
 * Finds a woreda within a region by subNumber, ID, or Amharic/English name
 */
export function findWoreda(region, query) {
  if (!region || !region.woredas || !query) return null;
  const q = String(query).trim().toLowerCase();
  return (
    region.woredas.find(
      (w) =>
        w.id.toLowerCase() === q ||
        w.subNumber === q ||
        w.nameAm.toLowerCase() === q ||
        w.nameEn.toLowerCase() === q
    ) || null
  );
}

/**
 * Formats a location object into a clean display string
 * e.g. "Bole, Addis Ababa" or "ሳዝጋ, ሳውላ, ደቡብ ኢትዮጵያ ክልል"
 */
export function formatLocationDisplay(location, lang = 'am') {
  if (!location) return '';
  if (typeof location === 'string') return location;

  const { city, zone, region, formatted } = location;
  if (formatted) return formatted;

  const parts = [city, zone, region].filter((p) => Boolean(p && String(p).trim()));
  return parts.join(', ');
}
