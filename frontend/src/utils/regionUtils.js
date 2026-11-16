import { regionalLocations } from '../constants/locationOptions';

/**
 * Normalizes and resolves any location string to its Ethiopian administrative region.
 */
export function detectRegion(locationStr) {
  if (!locationStr || typeof locationStr !== 'string') {
    return {
      id: 'other',
      nameEn: 'Other Locations',
      nameAm: 'ሌሎች አካባቢዎች',
      searchKey: '',
    };
  }

  const clean = locationStr.trim().toLowerCase();

  // Priority 1: Addis Ababa & sub-cities / neighborhoods
  const addisKeywords = [
    'addis',
    'አዲስ',
    'bole',
    'ቦሌ',
    'yeka',
    'የካ',
    'kirkos',
    'ቂርቆስ',
    'arada',
    'አራዳ',
    'addis ketema',
    'አዲስ ከተማ',
    'gulele',
    'ጉለሌ',
    'lideta',
    'ልደታ',
    'kolfe',
    'ኮልፌ',
    'nifas silk',
    'ንፋስ ስልክ',
    'akaki',
    'ቃሊቲ',
    'lemi kura',
    'ለሚ ኩራ',
    'megenagna',
    'መገናኛ',
    'cmc',
    'ሲኤምሲ',
    'summit',
    'ሰሚት',
    'sarbet',
    'ሳርቤት',
    'piassa',
    'ፒያሳ',
    'kazanchis',
    'ካዛንችስ',
    'gerji',
    'ገርጂ',
    'ayat',
    'አያት',
    'jackros',
    'ጃክሮስ',
  ];
  if (addisKeywords.some((kw) => clean.includes(kw))) {
    return {
      id: 'addis-ababa',
      nameEn: 'Addis Ababa',
      nameAm: 'አዲስ አበባ',
      searchKey: 'Addis Ababa',
    };
  }

  // Priority 2: Dire Dawa & neighborhoods
  const direDawaKeywords = [
    'dire dawa',
    'ድሬዳዋ',
    'ድሬ ዳዋ',
    'sabiyan',
    'ሳቢያን',
    'megala',
    'መጋላ',
    'ashewa',
    'አሸዋ',
    'gendakor',
    'ግንደቆር',
    'dechatu',
    'ደቻቱ',
    'kefira',
    'ከፊራ',
    'taiwan',
    'ታይዋን',
    'melka jebdu',
    'መልካ ጀብዱ',
  ];
  if (direDawaKeywords.some((kw) => clean.includes(kw))) {
    return {
      id: 'dire-dawa',
      nameEn: 'Dire Dawa',
      nameAm: 'ድሬዳዋ',
      searchKey: 'Dire Dawa',
    };
  }

  // Priority 3: South West Ethiopia Peoples' Region (ደቡብ ምዕራብ ኢትዮጵያ ሕዝቦች ክልል)
  const southWestKeywords = [
    'south west',
    'southwest',
    'ደቡብ ምዕራብ',
    'mizan aman',
    'ሚዛን አማን',
    'bonga',
    'ቦንጋ',
    'tepi',
    'ቴፒ',
    'masha',
    'ማሻ',
    'tercha',
    'ተርጫ',
    'turcha',
    'ቱርጫ',
    'maji',
    'ማጂ',
    'kolsho',
    'kolsha',
    'ኮልሾ',
    'ኮልሻ',
    'bero',
    'ቤሮ',
    'gidole',
    'ጊዶሌ',
    'debub bench',
    'ደቡብ ቤንች',
    'yeki',
    'የኪ',
    'gimbo',
    'ጊምቦ',
    'andracha',
    'አንድራቻ',
    'chena',
    'ቼና',
    'decha',
    'ዴቻ',
    'sheko',
    'ሸኮ',
    'gesha',
    'ገሻ',
    'kefa',
    'ከፋ',
    'sheka',
    'ሸካ',
    'bench sheko',
    'ቤንች ሸኮ',
    'dawro',
    'ዳውሮ',
    'west omo',
    'ምዕራብ ኦሞ',
    'kontaa',
    'ኮንታ',
  ];
  if (southWestKeywords.some((kw) => clean.includes(kw))) {
    return {
      id: 'south-west-ethiopia',
      nameEn: "South West Ethiopia Peoples' Region",
      nameAm: 'ደቡብ ምዕራብ ኢትዮጵያ ሕዝቦች ክልል',
      searchKey: "South West Ethiopia Peoples' Region",
    };
  }

  // Priority 4: Match against all Ethiopian Regional cities
  for (const reg of regionalLocations) {
    const rEn = reg.regionEn.toLowerCase();
    const rAm = reg.regionAm.toLowerCase();
    const rAmBase = reg.regionAm.replace(/^የ/, '').toLowerCase();

    // Check region name match (supports both with and without leading 'የ')
    if (clean.includes(rEn) || clean.includes(rAm) || clean.includes(rAmBase)) {
      const friendlyEn = cleanRegionName(reg.regionEn);
      return {
        id: slugify(reg.regionEn),
        nameEn: friendlyEn,
        nameAm: reg.regionAm.replace(/^የ/, ''),
        searchKey: friendlyEn,
      };
    }

    // Check city list match
    if (Array.isArray(reg.cities)) {
      for (const c of reg.cities) {
        if (c.en && clean.includes(c.en.toLowerCase())) {
          const friendlyEn = cleanRegionName(reg.regionEn);
          return {
            id: slugify(reg.regionEn),
            nameEn: friendlyEn,
            nameAm: reg.regionAm.replace(/^የ/, ''),
            searchKey: c.en,
          };
        }
        if (c.am && clean.includes(c.am)) {
          const friendlyEn = cleanRegionName(reg.regionEn);
          return {
            id: slugify(reg.regionEn),
            nameEn: friendlyEn,
            nameAm: reg.regionAm.replace(/^የ/, ''),
            searchKey: c.en || friendlyEn,
          };
        }
      }
    }
  }

  // Fallback to location string capitalized or "Other Locations"
  const formattedLoc = locationStr.charAt(0).toUpperCase() + locationStr.slice(1);
  return {
    id: slugify(formattedLoc) || 'other',
    nameEn: formattedLoc || 'Other Locations',
    nameAm: formattedLoc || 'ሌሎች አካባቢዎች',
    searchKey: formattedLoc,
  };
}

function cleanRegionName(name) {
  return name
    .replace(' City Administration', '')
    .replace(' Regional State', '')
    .trim();
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Groups an array of properties into regional buckets in priority order.
 * Addis Ababa is first, Dire Dawa second, followed by other active regions.
 */
export function groupPropertiesByRegion(properties = []) {
  if (!Array.isArray(properties) || properties.length === 0) {
    return [];
  }

  const regionMap = new Map();

  properties.forEach((prop) => {
    const reg = detectRegion(prop.location);
    if (!regionMap.has(reg.id)) {
      regionMap.set(reg.id, {
        id: reg.id,
        nameEn: reg.nameEn,
        nameAm: reg.nameAm,
        searchKey: reg.searchKey,
        properties: [],
      });
    }
    regionMap.get(reg.id).properties.push(prop);
  });

  const allGroups = Array.from(regionMap.values());

  // Priority sorting: Addis Ababa first, Dire Dawa second, then by count descending
  allGroups.sort((a, b) => {
    if (a.id === 'addis-ababa') return -1;
    if (b.id === 'addis-ababa') return 1;
    if (a.id === 'dire-dawa') return -1;
    if (b.id === 'dire-dawa') return 1;
    if (a.id === 'other') return 1;
    if (b.id === 'other') return -1;
    return b.properties.length - a.properties.length;
  });

  return allGroups;
}
