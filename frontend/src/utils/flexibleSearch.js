import { detectRegion } from './regionUtils';
import { regionalLocations } from '../constants/locationOptions';
import ethiopiaHierarchy from '../constants/ethiopiaHierarchy.json';

// Built-in location translation dictionary for Ethiopian cities
const locationTranslations = {
  "ጻምባ ጻላ": "Tsamba Tsala",
  "ሳዝጋ": "Sazga",
  "ያላ": "Yala",
  "ቦትሬ": "Botre",
  "ቁፄ": "Kutse",
  "ቄራ": "Kera",
  "መገናኛ": "Megenagna",
  "ዚርቆ": "Zirko",
  "ቦላ": "Bola",
  "ኩስቲ": "Kusti",
  "ጻላ": "Tsala",
  "ጉራዴ": "Gurade",
  "ሱካ": "Suka",
  "ቱርጋ": "Turga",
  "መቐለ": "Mekelle",
  "ሽሬ እንዳሥላሴ": "Shire Endasilasie",
  "ሽራሮ": "Shiraro",
  "ኣቢ ዓዲ": "Abi Adi",
  "ኣድዋ": "Adwa",
  "ኣኽሱም": "Axum",
  "ዓዲግራት": "Adigrat",
  "ውቕሮ": "Wukro",
  "ማይጨው": "Maychew",
  "ቆረም": "Korem",
  "ኣላማጣ": "Alamata",
  "ሑመራ": "Humera",
  "ዳንሻ": "Dansha",
  "እንዳባጉና": "Endabaguna",
  "እንቲቾ": "Enticho",
  "ኣጽቢ": "Atsbi",
  "ኤዳጋ ሓሙስ": "Edaga Hamus",
  "ዕዳጋ ሓሙስ": "Edaga Hamus",
  "ዛላ ኣንበሳ": "Zala Anbesa",
  "ሓውዜን": "Hawzen",
  "ፍሬወይኒ": "Freweyni",
  "ሓገረ ሰላም": "Hagere Selam",
  "ኣዲ ጉዶም": "Adi Gudom",
  "ሰመራ ሎጊያ": "Semera Logiya",
  "አሳይታ": "Asayita",
  "አሳማዱን": "Assamadun",
  "ዱብቲ": "Dubti",
  "ቺፍራ": "Chifra",
  "ሚሌ": "Mille",
  "አዋሽ": "Awash",
  "ወረር": "Werer",
  "ባሕር ዳር": "Bahir Dar",
  "ባህር ዳር": "Bahir Dar",
  "ጎንደር": "Gondar",
  "ደሴ": "Dessie",
  "ደብረ ብርሃን": "Debre Birhan",
  "ደብረ ማርቆስ": "Debre Markos",
  "ኮምቦልቻ": "Kombolcha",
  "ወልድያ": "Woldia",
  "ደብረ ታቦር": "Debre Tabor",
  "ላሊበላ": "Lalibela",
  "ሰቆጣ": "Sekota",
  "ዳንግላ": "Dangila",
  "ቡሬ": "Bure",
  "ፍኖተ ሰላም": "Finote Selam",
  "ከሚሴ": "Kemise",
  "ሞጣ": "Mota",
  "አዲስ ዘመን": "Addis Zemen",
  "ባቲ": "Bati",
  "እንጅባራ": "Injibara",
  "መርአዊ": "Merawi",
  "ሸዋ ሮቢት": "Shewa Robit",
  "ወረታ": "Wereta",
  "አርጎባ": "Argoba",
  "አዳማ": "Adama",
  "ቢሾፍቱ": "Bishoftu",
  "ጅማ": "Jimma",
  "ሻሸመኔ": "Shashemene",
  "አሰላ": "Asella",
  "ቡራዩ": "Burayu",
  "ሰበታ": "Sebeta",
  "አምቦ": "Ambo",
  "ሮቤ": "Robe",
  "ባቱ": "Batu",
  "ነቀምት": "Nekemte",
  "ሆለታ": "Holeta",
  "ጉደር": "Guder",
  "ወሊሶ": "Woliso",
  "ፊንፊኔ ዙሪያ": "Finfinne Surrounding",
  "ሻገር": "Shaggar",
  "ጊምቢ": "Gimbi",
  "ደምቢ ዶሎ": "Dembi Dolo",
  "መቱ": "Metu",
  "በደሌ": "Bedele",
  "ሊሙ ገነት": "Limmu Genet",
  "ያቤሎ": "Yabelo",
  "ዶዶላ": "Dodola",
  "ነገሌ ቦረና": "Negele Borana",
  "ነገሌ አርሲ": "Negele Arsi",
  "ሻኪሶ": "Shakiso",
  "ደደር": "Deder",
  "ጭሮ": "Chiro",
  "ሞጆ": "Mojo",
  "ሱሉልታ": "Sululta",
  "ዱከም": "Dukem",
  "ጅግጅጋ": "Jijiga",
  "ቶጎጫሌ": "Tog Wajaale",
  "ደገሃቡር": "Degehabur",
  "ቀብሪደሃር": "Kebri Dahar",
  "ጎዴ": "Gode",
  "ቀብሪበያህ": "Kebri Beyah",
  "አሶሳ": "Assosa",
  "ጊልጌል በለስ": "Gilgel Beles",
  "ካማሺ": "Kamashi",
  "ፓዌ": "Pawe",
  "ቶንጎ": "Tongo",
  "ወልቂጤ": "Wolkite",
  "ሆሳዕና": "Hosanna",
  "ቡታጅራ": "Butajira",
  "ዱራሜ": "Durame",
  "ወራቤ": "Worabe",
  "አላባ ቁሊቶ": "Alaba Kulito",
  "አገና": "Agena",
  "ወላይታ ሶዶ": "Wolaita Sodo",
  "አርባ ምንጭ": "Arba Minch",
  "ሳውላ": "Sawla",
  "ዲላ": "Dilla",
  "ጂንካ": "Jinka",
  "ካራት": "Karat",
  "ይርጋ ጨፌ": "Yirgachefe",
  "ቦዲቲ": "Boditi",
  "ጨንቻ": "Chencha",
  "ሚዛን አማን": "Mizan Aman",
  "ቦንጋ": "Bonga",
  "ቴፒ": "Tepi",
  "ማሻ": "Masha",
  "ተርጫ": "Tercha",
  "ቱርጫ": "Turcha",
  "ማጂ": "Maji",
  "ጊዶሌ": "Gidole",
  "ጋምቤላ": "Gambella",
  "ሐረር": "Harar",
  "ሀዋሳ": "Hawassa",
  "ሐዋሳ": "Hawassa",
  "ይርጋለም": "Yirgalem",
  "አለታ ወንዶ": "Aleta Wondo",
  "ሌኩ": "Leku",
  "አዲስ አበባ": "Addis Ababa",
  "ቦሌ": "Bole",
  "የካ": "Yeka",
  "ቂርቆስ": "Kirkos",
  "አራዳ": "Arada",
  "አዲስ ከተማ": "Addis Ketema",
  "ጉለሌ": "Gullele",
  "ልደታ": "Lideta",
  "ኮልፌ ቀራንዮ": "Kolfe Keranio",
  "ንፋስ ስልክ ላፍቶ": "Nifas Silk-Lafto",
  "አቃቂ ቃሊቲ": "Akaky Kaliti",
  "ለሚ ኩራ": "Lemi Kura",
  "ሲኤምሲ": "CMC",
  "ሰሚት": "Summit",
  "ሳርቤት": "Sarbet",
  "ፒያሳ": "Piassa",
  "ካዛንችስ": "Kazanchis",
  "ገርጂ": "Gerji",
  "አያት": "Ayat",
  "ጃክሮስ": "Jacros",
  "ድሬዳዋ": "Dire Dawa",
  "ድሬ ዳዋ": "Dire Dawa",
};

// Fast lookup map for all location pairs
const locMap = new Map();

function registerPair(a, b) {
  if (!a || !b) return;
  const aClean = a.trim().toLowerCase();
  const bClean = b.trim().toLowerCase();

  if (!locMap.has(aClean)) locMap.set(aClean, new Set());
  locMap.get(aClean).add(a.trim());
  locMap.get(aClean).add(b.trim());
  locMap.get(aClean).add(bClean);

  if (!locMap.has(bClean)) locMap.set(bClean, new Set());
  locMap.get(bClean).add(a.trim());
  locMap.get(bClean).add(b.trim());
  locMap.get(bClean).add(aClean);
}

// Populate from locationTranslations
for (const [am, en] of Object.entries(locationTranslations)) {
  registerPair(am, en);
}

// Populate from regionalLocations
if (Array.isArray(regionalLocations)) {
  regionalLocations.forEach((reg) => {
    registerPair(reg.regionAm, reg.regionEn);
    (reg.cities || []).forEach((c) => {
      registerPair(c.am, c.en);
    });
  });
}

// Populate from ethiopiaHierarchy
if (Array.isArray(ethiopiaHierarchy)) {
  ethiopiaHierarchy.forEach((reg) => {
    registerPair(reg.nameAm, reg.nameEn);
    (reg.woredas || []).forEach((w) => {
      registerPair(w.nameAm, w.nameEn);
      (w.cities || []).forEach((c) => {
        registerPair(c.nameAm, c.nameEn);
        registerPair(w.nameAm, c.nameAm);
        registerPair(w.nameEn, c.nameEn);
      });
    });
  });
}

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
      'edaga hamus', 'ኤዳጋ ሓሙስ', 'ዕዳጋ ሓሙስ',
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
];

/**
 * Returns all possible linguistic variants (English, Amharic, regional sub-names)
 * for a given location search string.
 */
export function getLocationVariants(locStr) {
  if (!locStr || typeof locStr !== 'string') return [];
  const clean = locStr.trim().toLowerCase();
  const variants = new Set([locStr.trim(), clean]);

  // Check direct lookup
  if (locMap.has(clean)) {
    for (const v of locMap.get(clean)) variants.add(v);
  }

  // Check substring matches in lookup
  for (const [key, set] of locMap.entries()) {
    if (key.includes(clean) || clean.includes(key)) {
      variants.add(key);
      for (const v of set) variants.add(v);
    }
  }

  // Check regional expansions
  for (const r of REGION_EXPANSIONS) {
    if (r.keys.some((k) => clean.includes(k) || k.includes(clean))) {
      r.names.forEach((n) => variants.add(n));
    }
  }

  return Array.from(variants);
}

/**
 * Checks if a property matches a location string accurately across languages.
 */
export function propertyMatchesLocation(property, locationStr) {
  if (!locationStr || typeof locationStr !== 'string' || !locationStr.trim()) {
    return true;
  }
  if (!property) return false;

  const variants = getLocationVariants(locationStr);
  const pSearchable = [
    property.location,
    property.locationDetails?.city,
    property.locationDetails?.neighborhood,
    property.locationDetails?.region,
    property.locationDetails?.village,
    property.title,
    property.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // 1. Direct or variant substring match
  if (variants.some((v) => pSearchable.includes(v.toLowerCase()))) {
    return true;
  }

  // 2. Region detection match
  const detected = detectRegion(property.location || '');
  const detectedSearchable = `${detected.nameEn} ${detected.nameAm} ${detected.id}`.toLowerCase();
  if (variants.some((v) => detectedSearchable.includes(v.toLowerCase()))) {
    return true;
  }

  return false;
}

/**
 * Checks if a property matches any given keyword query flexibly across all fields.
 */
export function propertyMatchesQuery(property, query) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    return true;
  }
  if (!property) return false;

  const q = query.toLowerCase().trim();

  // 1. Direct field matches
  const searchable = [
    property.title,
    property.description,
    property.location,
    property.category,
    property.propertyType,
    property.locationDetails?.city,
    property.locationDetails?.neighborhood,
    property.locationDetails?.region,
    property.locationDetails?.village,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (searchable.includes(q)) {
    return true;
  }

  // 2. Location & Region variants check
  if (propertyMatchesLocation(property, query)) {
    return true;
  }

  // 3. Category synonyms
  if (
    (q.includes('car') || q.includes('መኪና') || q.includes('vitz') || q.includes('corolla')) &&
    ((property.category || '').toLowerCase() === 'cars' || (property.title || '').match(/car|መኪና|vitz|corolla|vehicle/i))
  ) {
    return true;
  }
  if (
    (q.includes('warehouse') || q.includes('መጋዘን') || q.includes('storage') || q.includes('depot')) &&
    ((property.category || '').toLowerCase() === 'warehouses' || (property.title || '').match(/warehouse|መጋዘን|storage/i))
  ) {
    return true;
  }
  if (
    (q.includes('home') || q.includes('house') || q.includes('villa') || q.includes('apartment') || q.includes('ቤት') || q.includes('condo')) &&
    ((property.category || '').toLowerCase() === 'homes' || (property.title || '').match(/home|house|villa|apartment|ቤት|condo/i))
  ) {
    return true;
  }
  if (
    (q.includes('land') || q.includes('plot') || q.includes('መሬት') || q.includes('ቦታ')) &&
    ((property.category || '').toLowerCase() === 'land' || (property.title || '').match(/land|plot|መሬት|ቦታ/i))
  ) {
    return true;
  }
  if (
    (q.includes('commercial') || q.includes('shop') || q.includes('office') || q.includes('ሱቅ') || q.includes('ንግድ')) &&
    ((property.category || '').toLowerCase() === 'commercial' || (property.title || '').match(/commercial|shop|office|ሱቅ|ንግድ/i))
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

    // 5. Location filter
    if (location && location.trim()) {
      // If user typed a query that already matches this property, don't let a conflicting location filter drop it
      if (hasQuery && propertyMatchesQuery(p, query)) {
        // Query takes lead
        return true;
      }

      if (!propertyMatchesLocation(p, location)) {
        return false;
      }
    }

    return true;
  });
}
