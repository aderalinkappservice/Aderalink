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
 * 14 Ethiopian Administrative Regions with their respective cities
 */
export const ETHIOPIA_REGIONS = regionalLocations.map((reg, idx) => ({
  id: slugify(reg.regionEn) || `region_${idx + 1}`,
  index: idx + 1,
  nameAm: reg.regionAm,
  nameEn: reg.regionEn,
  cities: (reg.cities || []).map((c, cIdx) => ({
    id: `${slugify(reg.regionEn)}_${slugify(c.en) || cIdx + 1}`,
    nameAm: c.am,
    nameEn: c.en,
  })),
}));

/**
 * Known neighborhood lists for major Ethiopian cities
 */
export const NEIGHBORHOODS_BY_CITY = {
  // Addis Ababa Sub-cities & Neighborhoods (ሰፈር)
  'አዲስ አበባ': [
    { am: 'ቦሌ ሰፈር', en: 'Bole' },
    { am: 'ካዛንቺስ ሰፈር', en: 'Kazanchis' },
    { am: 'ፒያሳ ሰፈር', en: 'Piassa' },
    { am: 'ሳርቤት ሰፈር', en: 'Sarbet' },
    { am: 'መገናኛ ሰፈር', en: 'Megenagna' },
    { am: 'ሲኤምሲ ሰፈር', en: 'CMC' },
    { am: 'ሰሚት ሰፈር', en: 'Summit' },
    { am: 'ገርጂ ሰፈር', en: 'Gerji' },
    { am: 'አያት ሰፈር', en: 'Ayat' },
    { am: 'ጃክሮስ ሰፈር', en: 'Jackros' },
    { am: 'ጎፋ ሰፈር', en: 'Gofa' },
    { am: 'ቂርቆስ ሰፈር', en: 'Kirkos' },
    { am: 'ልደታ ሰፈር', en: 'Lideta' },
    { am: 'አራዳ ሰፈር', en: 'Arada' },
    { am: 'ቄራ ሰፈር', en: 'Kera' },
    { am: 'ሜክሲኮ ሰፈር', en: 'Mexico' },
    { am: 'ጦር ኃይሎች ሰፈር', en: 'Tor Hailoch' },
    { am: 'ኮተቤ ሰፈር', en: 'Kotebe' },
    { am: 'ቃሊቲ ሰፈር', en: 'Kaliti' },
    { am: 'አቃቂ ሰፈር', en: 'Akaki' },
    { am: 'ጀሞ ሰፈር', en: 'Jemo' },
    { am: 'አየር ጤና ሰፈር', en: 'Ayer Tena' },
    { am: 'ጉለሌ ሰፈር', en: 'Gulele' },
    { am: 'ሽሮሜዳ ሰፈር', en: 'Shiromeda' },
    { am: 'ፈረንሳይ ሰፈር', en: 'Ferensay' },
    { am: 'አስኮ ሰፈር', en: 'Asko' },
    { am: 'ቤተል ሰፈር', en: 'Bethel' },
  ],
  // Dire Dawa Neighborhoods (ሰፈር)
  'ድሬዳዋ': [
    { am: 'ሳቢያን ሰፈር', en: 'Sabiyan' },
    { am: 'መጋላ ሰፈር', en: 'Megala' },
    { am: 'አሸዋ ሰፈር', en: 'Ashewa' },
    { am: 'ግንደቆር ሰፈር', en: 'Gendakor' },
    { am: 'ደቻቱ ሰፈር', en: 'Dechatu' },
    { am: 'ከፊራ ሰፈር', en: 'Kefira' },
    { am: 'ታይዋን ሰፈር', en: 'Taiwan' },
    { am: 'መልካ ጀብዱ ሰፈር', en: 'Melka Jebdu' },
  ],
  // Hawassa Neighborhoods (ሰፈር)
  'ሀዋሳ': [
    { am: 'ፒያሳ ሰፈር', en: 'Piassa' },
    { am: 'ታቦር ሰፈር', en: 'Tabor' },
    { am: 'መናኸሪያ ሰፈር', en: 'Menahariya' },
    { am: 'ገበያ ሰፈር', en: 'Gebeya' },
    { am: 'ዳቶ ሰፈር', en: 'Dato' },
    { am: 'አዲስ ከተማ ሰፈር', en: 'Addis Ketema' },
  ],
  // Bahir Dar Neighborhoods (ሰፈር)
  'ባሕር ዳር': [
    { am: 'ቀበሌ 01 ሰፈር', en: 'Kebele 01' },
    { am: 'ቀበሌ 04 ሰፈር', en: 'Kebele 04' },
    { am: 'ቀበሌ 08 ሰፈር', en: 'Kebele 08' },
    { am: 'ቀበሌ 14 ሰፈር', en: 'Kebele 14' },
    { am: 'ጊዮርጊስ ሰፈር', en: 'Giyorgis' },
    { am: 'ዲፖ ሰፈር', en: 'Dipo' },
  ],
  // Adama / Nazret Neighborhoods (ሰፈር)
  'አዳማ': [
    { am: 'ቦሌ ሰፈር', en: 'Bole' },
    { am: 'ደሜካ ሰፈር', en: 'Demeka' },
    { am: 'መናኸሪያ ሰፈር', en: 'Menahariya' },
    { am: 'ፖስታ ቤት ሰፈር', en: 'Post Office' },
    { am: 'ፍራንኮ ሰፈር', en: 'Franko' },
  ],
  // Mekelle Neighborhoods (ሰፈር)
  'መቐለ': [
    { am: 'ቀበሌ 16 ሰፈር', en: 'Kebele 16' },
    { am: 'ቀበሌ 18 ሰፈር', en: 'Kebele 18' },
    { am: 'ሓወልቲ ሰፈር', en: 'Hawelti' },
    { am: 'ሰሜን ሰፈር', en: 'Semen' },
    { am: 'ዓዲ ሓቂ ሰፈር', en: 'Adi Haki' },
  ],
};

/**
 * Standard Ethiopian Neighborhood options available for any city
 */
export const DEFAULT_NEIGHBORHOODS = [
  { am: 'ቀበሌ 01 ሰፈር', en: 'Kebele 01' },
  { am: 'ቀበሌ 02 ሰፈር', en: 'Kebele 02' },
  { am: 'ቀበሌ 03 ሰፈር', en: 'Kebele 03' },
  { am: 'ቀበሌ 04 ሰፈር', en: 'Kebele 04' },
  { am: 'ፒያሳ ሰፈር', en: 'Piassa' },
  { am: 'መናኸሪያ ሰፈር', en: 'Menahariya' },
  { am: 'ማዕከል ሰፈር', en: 'City Center' },
  { am: 'አራዳ ሰፈር', en: 'Arada' },
  { am: 'ገበያ ሰፈር', en: 'Market Area' },
  { am: 'ሆስፒታል ሰፈር', en: 'Hospital Area' },
  { am: 'ዩኒቨርሲቲ ሰፈር', en: 'University Area' },
  { am: 'ፖስታ ቤት ሰፈር', en: 'Post Office Area' },
];

/**
 * Standard Ethiopian Village options (መንደር)
 */
export const DEFAULT_VILLAGES = [
  { am: 'መንደር 01', en: 'Village 01' },
  { am: 'መንደር 02', en: 'Village 02' },
  { am: 'መንደር 03', en: 'Village 03' },
  { am: 'መንደር 04', en: 'Village 04' },
  { am: 'መንደር 05', en: 'Village 05' },
  { am: 'ሰላም መንደር', en: 'Selam Village' },
  { am: 'ልማት መንደር', en: 'Limat Village' },
  { am: 'ብርሃን መንደር', en: 'Birhan Village' },
  { am: 'ፀሐይ መንደር', en: 'Tsehay Village' },
  { am: 'አዲስ መንደር', en: 'Addis Village' },
  { am: 'ፍቅር መንደር', en: 'Fikir Village' },
  { am: 'ጤና መንደር', en: 'Tena Village' },
  { am: 'ተስፋ መንደር', en: 'Tesfa Village' },
];

/**
 * Returns localized name for an item or string
 */
export function getLocalizedName(item, lang = 'am') {
  if (!item) return '';
  if (typeof item === 'string') {
    // If format is "Amharic (English)"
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
      const enMatch = r.nameEn.toLowerCase() === q || r.nameEn.toLowerCase().includes(q) || q.includes(r.nameEn.toLowerCase());
      const amMatch = r.nameAm.toLowerCase() === q || r.nameAm.includes(query) || query.includes(r.nameAm);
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

  const cityPool = region && region.cities ? region.cities : ETHIOPIA_REGIONS.flatMap((r) => r.cities);
  return (
    cityPool.find((c) => {
      const idMatch = c.id.toLowerCase() === q;
      const amMatch = c.nameAm.toLowerCase() === q || c.nameAm === query;
      const enMatch = c.nameEn.toLowerCase() === q;
      return idMatch || amMatch || enMatch;
    }) || null
  );
}

/**
 * Retrieves neighborhoods for a given city
 */
export function getNeighborhoodsForCity(cityName) {
  if (!cityName) return DEFAULT_NEIGHBORHOODS;
  const trimmed = String(cityName).trim();

  // Direct match
  if (NEIGHBORHOODS_BY_CITY[trimmed]) {
    return NEIGHBORHOODS_BY_CITY[trimmed];
  }

  // Partial match (e.g. "Addis Ababa" or "አዲስ አበባ")
  for (const [key, list] of Object.entries(NEIGHBORHOODS_BY_CITY)) {
    if (trimmed.includes(key) || key.includes(trimmed)) {
      return list;
    }
  }

  return DEFAULT_NEIGHBORHOODS;
}

/**
 * Parses a comma-separated location string into a 4-tier location object:
 * [village, neighborhood, city, region]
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
    // Single city name, find region if possible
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
 * Formats a location object into a clean 4-tier display string:
 * [village, neighborhood, city, region]
 * e.g. "መንደር 01, ቦሌ ሰፈር, አዲስ አበባ, የአዲስ አበባ ከተማ አስተዳደር"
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
