import { detectRegion } from './regionUtils';
import { regionalLocations } from '../constants/locationOptions';

// Region keyword expansion table for Ethiopia
const REGION_EXPANSIONS = [
  {
    keys: ['orom', 'oromia', 'oromiya', 'ኦሮሚያ'],
    names: [
      'orom', 'oromia', 'oromiya', 'ኦሮሚያ',
      'adama', 'አዳማ', 'bishoftu', 'ቢሾፍቱ', 'jimma', 'ጅማ',
      'shashemene', 'ሻሸመኔ', 'ambo', 'አምቦ', 'batu', 'ባቱ',
      'nekemte', 'ነቀምት', 'asella', 'አሰላ', 'burayu', 'ቡራዩ',
      'sebeta', 'ሰበታ', 'holeta', 'ሆለታ', 'guder', 'ጉደር',
      'woliso', 'ወሊሶ', 'finfinne', 'ፊንፊኔ', 'shaggar', 'ሻገር',
      'gimbi', 'ጊምቢ', 'dembi dolo', 'ደምቢ ዶሎ', 'metu', 'መቱ',
      'bedele', 'በደሌ', 'yabelo', 'ያቤሎ', 'dodola', 'ዶዶላ',
      'negele', 'ነገሌ', 'shakiso', 'ሻኪሶ', 'chiro', 'ጭሮ',
      'mojo', 'ሞጆ', 'sululta', 'ሱሉልታ', 'dukem', 'ዱከም',
    ],
  },
  {
    keys: ['tigr', 'tigray', 'ትግራይ'],
    names: [
      'tigr', 'tigray', 'ትግራይ',
      'mekelle', 'መቐለ', 'shire', 'ሽሬ', 'shiraro', 'ሽራሮ',
      'axum', 'ኣኽሱም', 'አክሱም', 'adwa', 'ኣድዋ', 'አድዋ',
      'adigrat', 'ዓዲግራት', 'wukro', 'ውቕሮ', 'maychew', 'ማይጨው',
      'korem', 'ቆረም', 'alamata', 'ኣላማጣ', 'humera', 'ሑመራ',
      'dansha', 'ዳንሻ', 'endabaguna', 'እንዳባጉና', 'abi adi', 'ኣቢ ዓዲ',
    ],
  },
  {
    keys: ['amhar', 'amhara', 'አማራ'],
    names: [
      'amhar', 'amhara', 'አማራ',
      'bahir dar', 'ባሕር ዳር', 'ባህር ዳር', 'gondar', 'ጎንደር',
      'dessie', 'ደሴ', 'debre birhan', 'ደብረ ብርሃን', 'debre markos', 'ደብረ ማርቆስ',
      'kombolcha', 'ኮምቦልቻ', 'woldia', 'ወልድያ', 'debre tabor', 'ደብረ ታቦር',
      'lalibela', 'ላሊበላ', 'sekota', 'ሰቆጣ', 'dangila', 'ዳንግላ',
      'bure', 'ቡሬ', 'finote selam', 'ፍኖተ ሰላም', 'mota', 'ሞጣ',
    ],
  },
  {
    keys: ['addis', 'አዲስ', 'bole', 'ቦሌ'],
    names: [
      'addis', 'አዲስ', 'bole', 'ቦሌ', 'yeka', 'የካ',
      'kirkos', 'ቂርቆስ', 'arada', 'አራዳ', 'addis ketema', 'አዲስ ከተማ',
      'gullele', 'ጉለሌ', 'lideta', 'ልደታ', 'kolfe', 'ኮልፌ',
      'nifas silk', 'ንፋስ ስልክ', 'akaky', 'ቃሊቲ', 'lemi kura', 'ለሚ ኩራ',
      'megenagna', 'መገናኛ', 'cmc', 'ሲኤምሲ', 'summit', 'ሰሚት',
      'sarbet', 'ሳርቤት', 'piassa', 'ፒያሳ', 'kazanchis', 'ካዛንችስ',
      'gerji', 'ገርጂ', 'ayat', 'አያት', 'jackros', 'ጃክሮስ',
    ],
  },
  {
    keys: ['sidam', 'sidama', 'ሲዳማ', 'hawassa', 'ሐዋሳ', 'ሀዋሳ'],
    names: ['sidam', 'sidama', 'ሲዳማ', 'hawassa', 'ሐዋሳ', 'ሀዋሳ', 'yirgalem', 'ይርጋለም', 'aleta wondo', 'አለታ ወንዶ'],
  },
  {
    keys: ['dire', 'ድሬዳዋ', 'ድሬ ዳዋ'],
    names: ['dire', 'dire dawa', 'ድሬዳዋ', 'ድሬ ዳዋ', 'sabiyan', 'ሳቢያን', 'megala', 'መጋላ', 'ashewa', 'አሸዋ'],
  },
  {
    keys: ['somali', 'ሶማሌ'],
    names: ['somali', 'ሶማሌ', 'jijiga', 'ጅግጅጋ', 'degehabur', 'ደገሃቡር', 'gode', 'ጎዴ'],
  },
  {
    keys: ['afar', 'አፋር'],
    names: ['afar', 'አፋር', 'semera', 'ሰመራ', 'asayita', 'አሳይታ', 'awash', 'አዋሽ'],
  },
  {
    keys: ['harar', 'ሐረር', 'harari'],
    names: ['harar', 'ሐረር', 'harari', 'ሐረሪ'],
  },
  {
    keys: ['gambella', 'ጋምቤላ'],
    names: ['gambella', 'ጋምቤላ'],
  },
  {
    keys: ['benishangul', 'ቤንሻንጉል'],
    names: ['benishangul', 'ቤንሻንጉል', 'assosa', 'አሶሳ'],
  },
  {
    keys: ['central', 'ማዕከላዊ'],
    names: ['central', 'ማዕከላዊ', 'wolkite', 'ወልቂጤ', 'hosanna', 'ሆሳዕና', 'butajira', 'ቡታጅራ'],
  },
  {
    keys: ['south', 'ደቡብ'],
    names: ['south', 'ደቡብ', 'wolaita', 'ወላይታ', 'arba minch', 'አርባ ምንጭ', 'dilla', 'ዲላ', 'jinka', 'ጂንካ'],
  },
];

// Build city translation pairs from regionalLocations
const CITY_TRANSLATIONS = [];
if (Array.isArray(regionalLocations)) {
  regionalLocations.forEach((reg) => {
    (reg.cities || []).forEach((c) => {
      if (c.en && c.am) {
        CITY_TRANSLATIONS.push({ en: c.en.toLowerCase(), am: c.am });
      }
    });
  });
}

/**
 * Checks if a string query looks like a regional/location search.
 */
export function isLocationQuery(query) {
  if (!query || typeof query !== 'string') return false;
  const q = query.toLowerCase().trim();
  for (const reg of REGION_EXPANSIONS) {
    if (reg.keys.some((k) => q.includes(k) || k.includes(q))) return true;
  }
  for (const c of CITY_TRANSLATIONS) {
    if (c.en.includes(q) || q.includes(c.en) || c.am.includes(q)) return true;
  }
  return false;
}

/**
 * Checks if a property matches any given keyword query flexibly across:
 * Title, Description, Location, Category, Region, City, Neighborhood, Village.
 */
export function propertyMatchesQuery(property, query) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    return true;
  }
  if (!property) return false;

  const q = query.toLowerCase().trim();

  // 1. Direct text field matches
  const title = (property.title || '').toLowerCase();
  const desc = (property.description || '').toLowerCase();
  const loc = (property.location || '').toLowerCase();
  const cat = (property.category || '').toLowerCase();
  const propType = (property.propertyType || '').toLowerCase();
  const city = (property.locationDetails?.city || '').toLowerCase();
  const neighborhood = (property.locationDetails?.neighborhood || '').toLowerCase();
  const region = (property.locationDetails?.region || '').toLowerCase();
  const village = (property.locationDetails?.village || '').toLowerCase();

  if (
    title.includes(q) ||
    desc.includes(q) ||
    loc.includes(q) ||
    cat.includes(q) ||
    propType.includes(q) ||
    city.includes(q) ||
    neighborhood.includes(q) ||
    region.includes(q) ||
    village.includes(q)
  ) {
    return true;
  }

  // 2. Region detection
  const reg = detectRegion(property.location || '');
  if (
    reg.nameEn.toLowerCase().includes(q) ||
    q.includes(reg.nameEn.toLowerCase()) ||
    reg.nameAm.includes(q) ||
    reg.id.includes(q)
  ) {
    return true;
  }

  // 3. Ethiopian Region expansion (e.g. typing "orom" matches all Oromia cities & properties)
  for (const r of REGION_EXPANSIONS) {
    const queryMatchesRegion = r.keys.some((k) => q.includes(k) || k.includes(q));
    if (queryMatchesRegion) {
      // Check if property is located in this region
      const propLocationLower = `${loc} ${region} ${city} ${neighborhood} ${reg.nameEn.toLowerCase()} ${reg.nameAm}`;
      if (r.names.some((name) => propLocationLower.includes(name))) {
        return true;
      }
    }
  }

  // 4. City translation pairs (e.g. typing "shiraro" matches "ሽራሮ")
  for (const c of CITY_TRANSLATIONS) {
    if (q.includes(c.en) || c.en.includes(q)) {
      if (loc.includes(c.am) || city.includes(c.am)) return true;
    }
    if (q.includes(c.am) || c.am.includes(q)) {
      if (loc.includes(c.en) || city.includes(c.en)) return true;
    }
  }

  // 5. Category synonyms
  if (
    (q.includes('car') || q.includes('መኪና') || q.includes('vitz') || q.includes('corolla')) &&
    (cat === 'cars' || title.match(/car|መኪና|vitz|corolla|vehicle/i))
  ) {
    return true;
  }
  if (
    (q.includes('warehouse') || q.includes('መጋዘን') || q.includes('storage') || q.includes('depot')) &&
    (cat === 'warehouses' || title.match(/warehouse|መጋዘን|storage/i))
  ) {
    return true;
  }
  if (
    (q.includes('home') || q.includes('house') || q.includes('villa') || q.includes('apartment') || q.includes('ቤት') || q.includes('condo')) &&
    (cat === 'homes' || title.match(/home|house|villa|apartment|ቤት|condo/i))
  ) {
    return true;
  }
  if (
    (q.includes('land') || q.includes('plot') || q.includes('መሬት') || q.includes('ቦታ')) &&
    (cat === 'land' || title.match(/land|plot|መሬት|ቦታ/i))
  ) {
    return true;
  }
  if (
    (q.includes('commercial') || q.includes('shop') || q.includes('office') || q.includes('ሱቅ') || q.includes('ንግድ')) &&
    (cat === 'commercial' || title.match(/commercial|shop|office|ሱቅ|ንግድ/i))
  ) {
    return true;
  }

  return false;
}

/**
 * Comprehensive flexible filter utility for properties list.
 */
export function filterProperties(properties = [], filters = {}) {
  if (!Array.isArray(properties)) return [];

  const { query, location, minPrice, maxPrice, availability, category } = filters;

  return properties.filter((p) => {
    // 1. Category filter
    if (category && category !== 'all') {
      const qCat = category.toLowerCase().trim();
      const pCat = (p.category || '').toLowerCase().trim();
      if (qCat === 'homes' || qCat === 'home') {
        if (pCat !== 'homes' && pCat !== 'home' && !(p.title || '').match(/ቤት|home|house|villa|apartment|condo/i)) {
          return false;
        }
      } else if (qCat === 'warehouses' || qCat === 'warehouse') {
        if (pCat !== 'warehouses' && pCat !== 'warehouse' && !(p.title || '').match(/መጋዘን|warehouse/i)) {
          return false;
        }
      } else if (qCat === 'cars' || qCat === 'car') {
        if (pCat !== 'cars' && pCat !== 'car' && !(p.title || '').match(/መኪና|car|vitz|corolla/i)) {
          return false;
        }
      } else if (qCat === 'land') {
        if (pCat !== 'land' && !(p.title || '').match(/መሬት|land|ቦታ/i)) {
          return false;
        }
      } else if (qCat === 'commercial') {
        if (pCat !== 'commercial' && !(p.title || '').match(/ሱቅ|ንግድ|commercial/i)) {
          return false;
        }
      }
    }

    // 2. Price filter
    if (minPrice && !isNaN(Number(minPrice))) {
      if (Number(p.price) < Number(minPrice)) return false;
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      if (Number(p.price) > Number(maxPrice)) return false;
    }

    // 3. Availability filter
    if (availability && availability !== 'any') {
      if (availability === 'available' && p.isAvailable === false) return false;
      if (availability === 'unavailable' && p.isAvailable !== false) return false;
    }

    // 4. Flexible Query Match
    const hasQuery = Boolean(query && query.trim());
    if (hasQuery) {
      if (!propertyMatchesQuery(p, query)) {
        return false;
      }
    }

    // 5. Location filter (only applies if no query, or if query aligns with location)
    if (location && location.trim()) {
      const locTarget = location.trim().toLowerCase();
      // If user typed a search query that matches this property, but location was an old filter from elsewhere,
      // allow query to lead so user doesn't get zero results due to stale location dropdown.
      if (hasQuery && isLocationQuery(query)) {
        // Query itself is location-based and already matched this property!
        return true;
      }

      const pLoc = (p.location || '').toLowerCase();
      const pCity = (p.locationDetails?.city || '').toLowerCase();
      const pReg = (p.locationDetails?.region || '').toLowerCase();
      const detected = detectRegion(p.location || '');

      const matchesLoc =
        pLoc.includes(locTarget) ||
        locTarget.includes(pLoc) ||
        pCity.includes(locTarget) ||
        locTarget.includes(pCity) ||
        pReg.includes(locTarget) ||
        locTarget.includes(pReg) ||
        detected.nameEn.toLowerCase().includes(locTarget) ||
        detected.nameAm.includes(location.trim());

      if (!matchesLoc) return false;
    }

    return true;
  });
}
