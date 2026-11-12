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

// City to region map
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

const NEIGHBORHOOD_POOL = [
  'ቀበሌ 01 ሰፈር',
  'ቀበሌ 02 ሰፈር',
  'ቀበሌ 03 ሰፈር',
  'ፒያሳ ሰፈር',
  'መናኸሪያ ሰፈር',
  'ማዕከል ሰፈር',
  'አራዳ ሰፈር',
  'ገበያ ሰፈር',
];

const ADDIS_NEIGHBORHOODS = [
  'ቦሌ ሰፈር',
  'ካዛንቺስ ሰፈር',
  'ፒያሳ ሰፈር',
  'ሳርቤት ሰፈር',
  'መገናኛ ሰፈር',
  'ሲኤምሲ ሰፈር',
  'ሰሚት ሰፈር',
  'ገርጂ ሰፈር',
  'አያት ሰፈር',
  'ልደታ ሰፈር',
];

const VILLAGE_POOL = [
  'መንደር 01',
  'መንደር 02',
  'መንደር 03',
  'መንደር 04',
  'ሰላም መንደር',
  'ልማት መንደር',
];

// Deterministic PRNG
function createRng(seed = 987654321) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

async function migrate() {
  const rng = createRng();
  console.log('--- Starting Location Hierarchy 4-Tier Migration ---');

  // 1. Update cityPropertyImages.json
  console.log('Updating cityPropertyImages.json...');
  for (const [cityName, info] of Object.entries(cityImages)) {
    const regMatch = cityToRegion[cityName] || {
      regionAm: 'የኢትዮጵያ ክልል',
      regionEn: 'Ethiopia Region',
    };

    const isAddis = regMatch.regionAm.includes('አዲስ አበባ');
    const nPool = isAddis ? ADDIS_NEIGHBORHOODS : NEIGHBORHOOD_POOL;
    const neighborhood = nPool[Math.floor(rng() * nPool.length)];
    const village = VILLAGE_POOL[Math.floor(rng() * VILLAGE_POOL.length)];
    const region = regMatch.regionAm;
    const city = cityName;

    const formattedLocation = [village, neighborhood, city, region].join(', ');

    info.region = region;
    info.city = city;
    info.neighborhood = neighborhood;
    info.village = village;
    info.location = formattedLocation;
  }

  fs.writeFileSync(cityImagesPath, JSON.stringify(cityImages, null, 2), 'utf8');
  console.log(`Saved updated cityPropertyImages.json with ${Object.keys(cityImages).length} entries.`);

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
    // Extract base city from existing location (could be "መገናኛ" or already compound)
    let baseCity = rawLoc.split(',').map((p) => p.trim()).pop() || rawLoc.trim();
    // If it was already a city or part of it, check match
    let matchedCityKey = Object.keys(cityToRegion).find(
      (k) => rawLoc.includes(k) || k === rawLoc || k === baseCity
    );

    if (!matchedCityKey) {
      // Fallback: check if any city in cityToRegion matches title or description
      matchedCityKey = Object.keys(cityToRegion).find(
        (k) => prop.title.includes(k) || prop.description.includes(k)
      );
    }

    if (!matchedCityKey) {
      matchedCityKey = 'አዲስ አበባ';
    }

    const regMatch = cityToRegion[matchedCityKey];
    const isAddis = regMatch.regionAm.includes('አዲስ አበባ');
    const nPool = isAddis ? ADDIS_NEIGHBORHOODS : NEIGHBORHOOD_POOL;
    const neighborhood = nPool[Math.floor(rng() * nPool.length)];
    const village = VILLAGE_POOL[Math.floor(rng() * VILLAGE_POOL.length)];
    const region = regMatch.regionAm;
    const city = matchedCityKey;

    const formatted = [village, neighborhood, city, region].join(', ');

    prop.location = formatted;
    prop.locationDetails = {
      region,
      city,
      neighborhood,
      village,
      formatted,
    };

    await prop.save();
    updatedCount++;
    if (updatedCount % 25 === 0 || updatedCount === properties.length) {
      console.log(`Updated ${updatedCount}/${properties.length} properties in MongoDB...`);
    }
  }

  console.log(`--- Migration Complete: ${updatedCount} properties updated successfully ---`);

  // Verify sample property
  const sample = await Property.findOne();
  console.log('Sample updated property:');
  console.log('Title:', sample.title);
  console.log('Location (String):', sample.location);
  console.log('LocationDetails (Object):', sample.locationDetails);

  await mongoose.disconnect();
  console.log('Disconnected from MongoDB.');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
