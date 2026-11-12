const fs = require('fs');
const path = require('path');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

// Load ethiopiaHierarchy.json
const hierarchyData = require('../../frontend/src/constants/ethiopiaHierarchy.json');
const regionalLocationsData = require('../../frontend/src/constants/locationOptions.js');
const regionalLocations = regionalLocationsData.regionalLocations;

// Load city property images JSON
const cityImagesPath = path.join(__dirname, '../constants/cityPropertyImages.json');
const cityImages = JSON.parse(fs.readFileSync(cityImagesPath, 'utf8'));

// Build lookup map from ethiopiaHierarchy.json
const cityMap = {};

hierarchyData.forEach((region) => {
  (region.woredas || []).forEach((woreda) => {
    const isSingleSelf =
      woreda.cities &&
      woreda.cities.length === 1 &&
      (woreda.cities[0].nameAm.trim() === woreda.nameAm.trim() ||
        woreda.cities[0].nameEn.trim().toLowerCase() === woreda.nameEn.trim().toLowerCase());

    const neighborhoods = isSingleSelf || !woreda.cities ? [] : woreda.cities;

    const entry = {
      regionAm: region.nameAm.trim(),
      regionEn: region.nameEn.trim(),
      cityAm: woreda.nameAm.trim(),
      cityEn: woreda.nameEn.trim(),
      subNumber: woreda.subNumber || '',
      neighborhoods: neighborhoods,
    };

    cityMap[woreda.nameAm.trim()] = entry;
    cityMap[woreda.nameEn.trim().toLowerCase()] = entry;

    // Index each neighborhood pointing to this woreda/city
    neighborhoods.forEach((n) => {
      cityMap[n.nameAm.trim()] = {
        ...entry,
        matchedNeighborhood: n.nameAm.trim(),
      };
      cityMap[n.nameEn.trim().toLowerCase()] = {
        ...entry,
        matchedNeighborhood: n.nameAm.trim(),
      };
    });
  });
});

// Map any supplemental regional towns from locationOptions.js
regionalLocations.forEach((reg) => {
  (reg.cities || []).forEach((c) => {
    if (!cityMap[c.am.trim()]) {
      cityMap[c.am.trim()] = {
        regionAm: reg.regionAm.trim(),
        regionEn: reg.regionEn.trim(),
        cityAm: c.am.trim(),
        cityEn: c.en.trim(),
        subNumber: '',
        neighborhoods: [],
      };
    }
  });
});

// Explicit fix for ጻምባ ጻላ (Tigray)
cityMap['ጻምባ ጻላ'] = {
  regionAm: 'ትግራይ ክልል',
  regionEn: 'Tigray Region',
  cityAm: 'ጻምባ ጻላ',
  cityEn: 'Tsamba Tsala',
  subNumber: '',
  neighborhoods: [],
};

// Deterministic PRNG
function createRng(seed = 135792468) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Resolves location based strictly on ethiopiaHierarchy.json:
 * - Level 1: Region
 * - Level 2: City / Town (e.g. 1.1 Shire, 1.2 Shiraro, 1.5 Axum...)
 * - Level 3: Neighborhood (only if woreda has distinct sub-items, like 1.5.1 Hawelti, 1.5.2 Kindya...)
 *            Otherwise, empty string ""!
 * - Level 4: Village (always empty string "" as instructed)
 */
function resolveLocation(key, englishName, rng) {
  const kTrim = key.trim();
  const enLower = (englishName || '').trim().toLowerCase();

  const match = cityMap[kTrim] || cityMap[enLower] || cityMap['አዲስ አበባ'];

  const region = match.regionAm;
  const city = match.cityAm;
  let neighborhood = '';

  if (match.matchedNeighborhood) {
    neighborhood = match.matchedNeighborhood;
  } else if (match.neighborhoods && match.neighborhoods.length > 0) {
    const picked = match.neighborhoods[Math.floor(rng() * match.neighborhoods.length)];
    neighborhood = picked.nameAm.trim();
  }

  const village = ''; // Village is left blank

  // Formatted: if neighborhood exists -> "neighborhood, city, region"
  // If no neighborhood -> "city, region"
  const formatted = [neighborhood, city, region].filter(Boolean).join(', ');

  return {
    region,
    city,
    neighborhood,
    village,
    formatted,
  };
}

async function migrate() {
  const rng = createRng();
  console.log('--- Starting ethiopiaHierarchy-based Location Migration ---');

  let withNeighborhoodCount = 0;
  let withoutNeighborhoodCount = 0;

  // 1. Update cityPropertyImages.json
  console.log('Updating cityPropertyImages.json...');
  for (const [cityName, info] of Object.entries(cityImages)) {
    const loc = resolveLocation(cityName, info.english, rng);
    info.region = loc.region;
    info.city = loc.city;
    info.neighborhood = loc.neighborhood;
    info.village = loc.village;
    info.location = loc.formatted;

    if (loc.neighborhood) {
      withNeighborhoodCount++;
    } else {
      withoutNeighborhoodCount++;
    }
  }

  fs.writeFileSync(cityImagesPath, JSON.stringify(cityImages, null, 2), 'utf8');
  console.log(`Saved updated cityPropertyImages.json (${Object.keys(cityImages).length} total).`);
  console.log(`-> Listings with sub-neighborhoods (e.g. 1.5 Axum, Adigrat, Addis Ababa...): ${withNeighborhoodCount}`);
  console.log(`-> Listings without neighborhoods (e.g. 1.1 Shire, 1.2 Shiraro, 1.3 Abi Adi...): ${withoutNeighborhoodCount}`);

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
    let matchedKey = Object.keys(cityImages).find((k) => rawLoc.includes(k));

    if (!matchedKey) {
      matchedKey = Object.keys(cityImages).find(
        (k) => prop.title.includes(k) || prop.description.includes(k)
      );
    }

    if (!matchedKey) {
      matchedKey = Object.keys(cityMap).find((k) => rawLoc.includes(k));
    }

    if (!matchedKey) {
      matchedKey = 'አዲስ አበባ';
    }

    const loc = resolveLocation(matchedKey, '', rng);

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

  // Verification samples
  console.log('\n--- Verification Samples ---');
  const axumProp = await Property.findOne({ 'locationDetails.city': 'ኣኽሱም' });
  console.log('Axum (1.5 with neighborhood):', axumProp?.location, axumProp?.locationDetails);

  const shireProp = await Property.findOne({ 'locationDetails.city': 'ሽሬ እንዳሥላሴ' });
  console.log('Shire (1.1 without neighborhood):', shireProp?.location, shireProp?.locationDetails);

  const shiraroProp = await Property.findOne({ 'locationDetails.city': 'ሽራሮ' });
  console.log('Shiraro (1.2 without neighborhood):', shiraroProp?.location, shiraroProp?.locationDetails);

  await mongoose.disconnect();
  console.log('\nDisconnected from MongoDB.');
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
