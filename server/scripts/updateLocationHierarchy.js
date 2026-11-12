const fs = require('fs');
const path = require('path');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

// Import regional locations
const regionalLocationsData = require('../../frontend/src/constants/locationOptions.js');
const regionalLocations = regionalLocationsData.regionalLocations;

// Load city property images JSON
const cityImagesPath = path.join(__dirname, '../constants/cityPropertyImages.json');
const cityImages = JSON.parse(fs.readFileSync(cityImagesPath, 'utf8'));

// Authentic Neighborhoods dictionary for major metropolitan cities ONLY
const MAJOR_CITY_NEIGHBORHOODS = {
  'አዲስ አበባ': [
    'ቦሌ ሰፈር',
    'ካዛንቺስ ሰፈር',
    'ፒያሳ ሰፈር',
    'ሳርቤት ሰፈር',
    'መገናኛ ሰፈር',
    'ሲኤምሲ ሰፈር',
    'ሰሚት ሰፈር',
    'ገርጂ ሰፈር',
    'አያት ሰፈር',
    'ጃክሮስ ሰፈር',
    'ጎፋ ሰፈር',
    'ቂርቆስ ሰፈር',
    'ልደታ ሰፈር',
    'አራዳ ሰፈር',
    'ቄራ ሰፈር',
    'ሜክሲኮ ሰፈር',
    'ኮተቤ ሰፈር',
    'ቃሊቲ ሰፈር',
    'አቃቂ ሰፈር',
    'ጀሞ ሰፈር',
    'ለቡ ሰፈር',
    'ላፍቶ ሰፈር',
    'አየር ጤና ሰፈር',
    'ጉለሌ ሰፈር',
    'ሽሮሜዳ ሰፈር',
    'ፈረንሳይ ሰፈር',
    'አስኮ ሰፈር',
    'ቤተል ሰፈር',
  ],
  'ድሬዳዋ': [
    'ሳቢያን ሰፈር',
    'መጋላ ሰፈር',
    'አሸዋ ሰፈር',
    'ግንደቆር ሰፈር',
    'ደቻቱ ሰፈር',
    'ከፊራ ሰፈር',
    'ታይዋን ሰፈር',
    'መልካ ጀብዱ ሰፈር',
  ],
  'ሀዋሳ': [
    'ፒያሳ ሰፈር',
    'ታቦር ሰፈር',
    'መናኸሪያ ሰፈር',
    'ገበያ ሰፈር',
    'ዳቶ ሰፈር',
    'አዲስ ከተማ ሰፈር',
  ],
  'ባሕር ዳር': [
    'ቀበሌ 01 ሰፈር',
    'ቀበሌ 04 ሰፈር',
    'ቀበሌ 08 ሰፈር',
    'ቀበሌ 14 ሰፈር',
    'ጊዮርጊስ ሰፈር',
    'ዲፖ ሰፈር',
    'አባይ ማዶ ሰፈር',
  ],
  'አዳማ': [
    'ቦሌ ሰፈር',
    'ደሜካ ሰፈር',
    'መናኸሪያ ሰፈር',
    'ፖስታ ቤት ሰፈር',
    'ፍራንኮ ሰፈር',
  ],
  'መቐለ': [
    'ቀበሌ 16 ሰፈር',
    'ቀበሌ 18 ሰፈር',
    'ሓወልቲ ሰፈር',
    'ሰሜን ሰፈር',
    'ዓዲ ሓቂ ሰፈር',
    'ዓይደር ሰፈር',
  ],
  'ጎንደር': [
    'አራዳ ሰፈር',
    'ፒያሳ ሰፈር',
    'አዘዞ ሰፈር',
    'ማራኪ ሰፈር',
    'ቸቸላ ሰፈር',
  ],
  'ደሴ': [
    'ፒያሳ ሰፈር',
    'ሮቢት ሰፈር',
    'ሆቴል ሰፈር',
    'መናኸሪያ ሰፈር',
  ],
  'ጅማ': [
    'አራዳ ሰፈር',
    'መንደራ ሰፈር',
    'አባ ጅፋር ሰፈር',
    'ጂንጆ ሰፈር',
    'ሂርማታ ሰፈር',
  ],
  'ቢሾፍቱ': [
    'ሆራ ሰፈር',
    'ባቦጋያ ሰፈር',
    'ኩሪፍቱ ሰፈር',
    'ካጂማ ሰፈር',
  ],
  'ሐረር': [
    'ጁጎል ሰፈር',
    'አራተኛ ሰፈር',
    'ሸንኮር ሰፈር',
  ],
};

// Map of all cities to their official Region
const cityToRegion = {
  'ቄራ': { regionAm: 'የአዲስ አበባ ከተማ አስተዳደር', regionEn: 'Addis Ababa City Administration' },
  'መገናኛ': { regionAm: 'የአዲስ አበባ ከተማ አስተዳደር', regionEn: 'Addis Ababa City Administration' },
  'ጻምባ ጻላ': { regionAm: 'ትግራይ ክልል', regionEn: 'Tigray Region' },
};

regionalLocations.forEach((reg) => {
  reg.cities.forEach((c) => {
    cityToRegion[c.am] = {
      regionAm: reg.regionAm,
      regionEn: reg.regionEn,
      cityAm: c.am,
      cityEn: c.en,
    };
  });
});

// Deterministic PRNG
function createRng(seed = 543210987) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Resolves proper 4-tier location for any city key.
 * Only major metropolitan cities get authentic neighborhoods.
 * Small towns do not have fake neighborhoods.
 */
function resolveLocationForCity(rawCityKey, rng) {
  const trimmed = rawCityKey.trim();
  const regMatch = cityToRegion[trimmed] || {
    regionAm: 'የኢትዮጵያ ክልል',
    regionEn: 'Ethiopia Region',
  };

  const isAddis = regMatch.regionAm.includes('አዲስ አበባ');

  // Case 1: Addis Ababa sub-city/neighborhood listed as the city key
  // e.g. "መገናኛ", "ቄራ", "ቦሌ", "ካዛንቺስ", "ፒያሳ"
  if (isAddis) {
    let neighborhoodName = '';
    let cityName = 'አዲስ አበባ';

    if (trimmed === 'አዲስ አበባ') {
      const pool = MAJOR_CITY_NEIGHBORHOODS['አዲስ አበባ'];
      neighborhoodName = pool[Math.floor(rng() * pool.length)];
    } else {
      // The key is the neighborhood itself!
      neighborhoodName = trimmed.endsWith(' ሰፈር') ? trimmed : `${trimmed} ሰፈር`;
    }

    const formatted = `${neighborhoodName}, ${cityName}, ${regMatch.regionAm}`;
    return {
      region: regMatch.regionAm,
      city: cityName,
      neighborhood: neighborhoodName,
      village: '',
      formatted,
    };
  }

  // Case 2: Other Major Cities that have known neighborhoods
  if (MAJOR_CITY_NEIGHBORHOODS[trimmed]) {
    const pool = MAJOR_CITY_NEIGHBORHOODS[trimmed];
    const neighborhoodName = pool[Math.floor(rng() * pool.length)];
    const formatted = `${neighborhoodName}, ${trimmed}, ${regMatch.regionAm}`;
    return {
      region: regMatch.regionAm,
      city: trimmed,
      neighborhood: neighborhoodName,
      village: '',
      formatted,
    };
  }

  // Case 3: Smaller regional towns (Dansha, Kutse, Sazga, Yala, etc.)
  // These towns do NOT have metropolitan neighborhoods!
  const formatted = `${trimmed}, ${regMatch.regionAm}`;
  return {
    region: regMatch.regionAm,
    city: trimmed,
    neighborhood: '',
    village: '',
    formatted,
  };
}

async function migrate() {
  const rng = createRng();
  console.log('--- Starting Realistic Location Hierarchy Migration ---');
  console.log('Rules: Major cities have authentic neighborhoods. Small towns have NO fake neighborhoods.');

  // 1. Update cityPropertyImages.json
  console.log('Updating cityPropertyImages.json...');
  let majorCount = 0;
  let smallTownCount = 0;

  for (const [cityName, info] of Object.entries(cityImages)) {
    const loc = resolveLocationForCity(cityName, rng);
    info.region = loc.region;
    info.city = loc.city;
    info.neighborhood = loc.neighborhood;
    info.village = loc.village;
    info.location = loc.formatted;

    if (loc.neighborhood) {
      majorCount++;
    } else {
      smallTownCount++;
    }
  }

  fs.writeFileSync(cityImagesPath, JSON.stringify(cityImages, null, 2), 'utf8');
  console.log(`Saved updated cityPropertyImages.json with ${Object.keys(cityImages).length} entries.`);
  console.log(`-> Major city listings with authentic neighborhoods: ${majorCount}`);
  console.log(`-> Small town listings without fake neighborhoods: ${smallTownCount}`);

  // 2. Connect to MongoDB Atlas and update all Property listings
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB Atlas successfully.');

  const Property = require('../models/Property');
  const properties = await Property.find({});
  console.log(`Found ${properties.length} property listings in MongoDB.`);

  let updatedCount = 0;
  for (const prop of properties) {
    const rawLoc = prop.location || '';
    // Look up in cityPropertyImages by matching any city key
    let matchedCityKey = Object.keys(cityImages).find((k) => rawLoc.includes(k));

    if (!matchedCityKey) {
      matchedCityKey = Object.keys(cityImages).find(
        (k) => prop.title.includes(k) || prop.description.includes(k)
      );
    }

    if (!matchedCityKey) {
      matchedCityKey = Object.keys(cityToRegion).find((k) => rawLoc.includes(k));
    }

    if (!matchedCityKey) {
      matchedCityKey = 'አዲስ አበባ';
    }

    const loc = resolveLocationForCity(matchedCityKey, rng);

    prop.location = loc.formatted;
    prop.locationDetails = {
      region: loc.region,
      city: loc.city,
      neighborhood: loc.neighborhood,
      village: loc.village,
      formatted: loc.formatted,
    };

    await prop.save();
    updatedCount++;
    if (updatedCount % 25 === 0 || updatedCount === properties.length) {
      console.log(`Updated ${updatedCount}/${properties.length} properties in MongoDB...`);
    }
  }

  console.log(`--- Migration Complete: ${updatedCount} properties updated successfully ---`);

  // Verify sample properties
  console.log('\n--- Verification Samples ---');
  const addisSample = await Property.findOne({ 'locationDetails.region': { $regex: 'አዲስ አበባ' } });
  console.log('Addis Ababa Sample:');
  console.log('Title:', addisSample?.title);
  console.log('Location:', addisSample?.location);
  console.log('LocationDetails:', addisSample?.locationDetails);

  const townSample = await Property.findOne({
    'locationDetails.region': { $not: { $regex: 'አዲስ አበባ' } },
    'locationDetails.neighborhood': '',
  });
  console.log('\nRegional Small Town Sample:');
  console.log('Title:', townSample?.title);
  console.log('Location:', townSample?.location);
  console.log('LocationDetails:', townSample?.locationDetails);

  await mongoose.disconnect();
  console.log('\nDisconnected from MongoDB.');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
