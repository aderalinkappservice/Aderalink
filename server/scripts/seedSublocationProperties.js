const fs = require('fs');
const path = require('path');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Property = require('../models/Property');
const User = require('../models/User');

const hierarchyData = require('../../frontend/src/constants/ethiopiaHierarchy.json');
const cityImagesPath = path.join(__dirname, '../constants/cityPropertyImages.json');
const cityImages = JSON.parse(fs.readFileSync(cityImagesPath, 'utf8'));

// Categorized pool of existing Cloudinary URLs (do not generate new images)
const imagePool = {
  Homes: [],
  Warehouse: [],
  Cars: [],
  Land: [],
  Commercial: [],
};

// Collect existing authentic Cloudinary URLs
Object.values(cityImages).forEach((entry) => {
  const url = entry.imageUrl;
  if (!url) return;
  const cat = (entry.category || '').toLowerCase();
  if (cat.includes('home')) {
    imagePool.Homes.push(url);
    imagePool.Land.push(url);
  } else if (cat.includes('warehouse')) {
    imagePool.Warehouse.push(url);
    imagePool.Commercial.push(url);
  } else if (cat.includes('car')) {
    imagePool.Cars.push(url);
  }
});

// Fallback safety in case any pool is empty
if (imagePool.Homes.length === 0) imagePool.Homes = [imagePool.Warehouse[0]];
if (imagePool.Warehouse.length === 0) imagePool.Warehouse = [imagePool.Homes[0]];
if (imagePool.Cars.length === 0) imagePool.Cars = [imagePool.Homes[0]];
if (imagePool.Land.length === 0) imagePool.Land = imagePool.Homes.slice(0, 5);
if (imagePool.Commercial.length === 0) imagePool.Commercial = imagePool.Warehouse.slice(0, 5);

console.log('Existing Image Pool Sizes:', {
  Homes: imagePool.Homes.length,
  Warehouse: imagePool.Warehouse.length,
  Cars: imagePool.Cars.length,
  Land: imagePool.Land.length,
  Commercial: imagePool.Commercial.length,
});

// Deterministic PRNG for reproducible random generation
function createRng(seed = 987654321) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Weighted distribution: 40% Homes, 25% Warehouse, 15% Cars, 10% Commercial, 10% Land
const CATEGORY_WEIGHTS = [
  'Homes', 'Homes', 'Homes', 'Homes',
  'Warehouse', 'Warehouse',
  'Cars', 'Cars',
  'Commercial',
  'Land',
];

function generateListingForSublocation(sub, rng, ownerId) {
  const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  const category = pick(CATEGORY_WEIGHTS);
  const pool = imagePool[category] || imagePool.Homes;
  const numImages = randInt(1, Math.min(3, pool.length));
  const images = [];
  const startIdx = randInt(0, pool.length - 1);
  for (let i = 0; i < numImages; i++) {
    images.push(pool[(startIdx + i) % pool.length]);
  }

  const subName = sub.subAm;
  const subNameEn = sub.subEn;
  const cityName = sub.cityAm;
  const cityNameEn = sub.cityEn;
  const regionName = sub.regionAm;

  let title = '';
  let price = 0;
  let description = '';

  if (category === 'Homes') {
    const titles = [
      `ባለ 2 መኝታ ምቹ የመኖሪያ ቤት በ${subName}`,
      `በ${subName} የሚከራይ ቆንጆ የመኖሪያ ቤት`,
      `ግቢ ያለው ምቹ ቤት በ${subName}`,
      `ለቤተሰብ የሚስማማ የመኖሪያ ቤት በ${subName}`,
      `በ${subName} ሰፈር የሚገኝ ቪላ ቤት`,
    ];
    title = pick(titles);
    price = pick([6500, 7500, 8500, 9500, 11000, 13000, 15000, 18000, 22000]);
    description = `በ${subName} (${subNameEn})፣ ${cityName} (${cityNameEn}) ሰፈር ውስጥ የሚገኝ ምቹ የኢትዮጵያ መደበኛ የመኖሪያ ቤት። ውሃ እና መብራት የተሟላለት፣ ጸጥ ያለና ለመኖሪያ ተስማሚ አካባቢ።`;
  } else if (category === 'Warehouse') {
    const titles = [
      `በ${subName} የሚከራይ ሰፊ መጋዘን`,
      `የዕቃና ምርት ማከማቻ አስተማማኝ መጋዘን በ${subName}`,
      `የንግድ እና የሸቀጥ ማከማቻ መጋዘን በ${subName}`,
      `ለተሽከርካሪ ማቆሚያና ማከማቻ የሚሆን መጋዘን በ${subName}`,
    ];
    title = pick(titles);
    price = pick([18000, 22000, 26000, 32000, 38000, 45000, 52000]);
    description = `በ${subName} (${subNameEn})፣ ${cityName} የንግድ ቀጠና ውስጥ የሚገኝ ጠንካራ መጋዘን (Warehouse)። ለጅምላ ንግድ፣ ለእህልና ለተለያዩ ዕቃዎች ማከማቻ ምቹ፣ የመኪና መጫኛና ማውረጃ ያለው።`;
  } else if (category === 'Cars') {
    const titles = [
      `በ${subName} ለኪራይ የቀረበ መኪና (Toyota Corolla / Vitz)`,
      `ለቀን እና ለወር ኪራይ የሚሆን መኪና በ${subName}`,
      `ምቹ እና አነስተኛ ነዳጅ ቆጣቢ መኪና በ${subName}`,
      `በ${subName} የሚከራይ የከተማ መኪና`,
    ];
    title = pick(titles);
    price = pick([2500, 2800, 3000, 3200, 3500, 4000]);
    description = `በ${subName} (${subNameEn})፣ ${cityName} ለዕለታዊ ወይም ለወርሃዊ ኪራይ የቀረበ ንጹህ እና አስተማማኝ መኪና (Toyota Corolla / Vitz / Minibus)። ለከተማ ውስጥ እና ለረጅም ጉዞ ምቹ።`;
  } else if (category === 'Land') {
    const titles = [
      `በ${subName} ለኪራይ የቀረበ ሰፊ ክፍት ቦታ / መሬት`,
      `ለተለያዩ አገልግሎቶች የሚሆን ቦታ በ${subName}`,
      `ለቢዝነስ ወይም ለግቢ አገልግሎት የሚመች መሬት በ${subName}`,
    ];
    title = pick(titles);
    price = pick([12000, 15000, 20000, 28000, 35000]);
    description = `በ${subName} (${subNameEn})፣ ${cityName} የሚገኝ ሰፊ ክፍት ቦታ (Land / Plot)። ለተለያዩ ጊዜያዊ ስራዎች፣ ለኮንስትራክሽን ዕቃዎች ማስቀመጫ ወይም ለንግድ እንቅስቃሴ አመቺ።`;
  } else {
    // Commercial
    const titles = [
      `በ${subName} የሚከራይ የንግድ ሱቅ / ቢሮ`,
      `ለንግድ ስራ አመቺ የሆነ ሰፊ ሱቅ በ${subName}`,
      `ለድርጅት ወይም ለቢሮ የሚሆን ቦታ በ${subName}`,
    ];
    title = pick(titles);
    price = pick([14000, 18000, 24000, 30000, 40000]);
    description = `በ${subName} (${subNameEn})፣ ${cityName} ዋና መንገድ ዳር የሚገኝ ለንግድ፣ ለሱቅ ወይም ለቢሮ አገልግሎት ተስማሚ የሆነ የንግድ ቦታ (Commercial space)።`;
  }

  const isAvailable = rng() > 0.15; // 85% available, 15% unavailable
  const averageRating = Number((4.0 + rng() * 1.0).toFixed(1));
  const totalReviews = randInt(2, 16);

  const formattedLocation = sub.isDistinctNeighborhood
    ? `${sub.subAm}, ${sub.cityAm}, ${sub.regionAm}`
    : `${sub.cityAm}, ${sub.regionAm}`;

  return {
    title,
    description,
    price,
    location: formattedLocation,
    locationDetails: {
      region: sub.regionAm,
      city: sub.cityAm,
      neighborhood: sub.isDistinctNeighborhood ? sub.subAm : '',
      village: '',
      formatted: formattedLocation,
    },
    category,
    images,
    owner: ownerId,
    isAvailable,
    averageRating,
    totalReviews,
  };
}

async function runSeed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected successfully!');

    // Find target owner for mock listings
    const targetOwner = await User.findOne({ email: 'ashenafinatnael985@gmail.com' });
    if (!targetOwner) {
      throw new Error('Target user ashenafinatnael985@gmail.com not found.');
    }
    console.log(`Using mock data owner: ${targetOwner.email} (${targetOwner._id})`);

    // Extract all sublocations from hierarchy
    const sublocations = [];
    hierarchyData.forEach((region) => {
      (region.woredas || []).forEach((woreda) => {
        (woreda.cities || []).forEach((sub) => {
          sublocations.push({
            regionAm: region.nameAm.trim(),
            regionEn: region.nameEn.trim(),
            cityAm: woreda.nameAm.trim(),
            cityEn: woreda.nameEn.trim(),
            subAm: sub.nameAm.trim(),
            subEn: sub.nameEn.trim(),
            isDistinctNeighborhood: sub.nameAm.trim() !== woreda.nameAm.trim(),
          });
        });
      });
    });

    console.log(`Extracted ${sublocations.length} sublocations.`);

    const rng = createRng(424242);
    const operations = [];

    for (let i = 0; i < sublocations.length; i++) {
      const sub = sublocations[i];
      const owner = targetOwner._id;
      const listingData = generateListingForSublocation(sub, rng, owner);

      const filter = {
        'locationDetails.city': sub.cityAm,
        'locationDetails.neighborhood': sub.isDistinctNeighborhood ? sub.subAm : '',
      };

      operations.push({
        updateOne: {
          filter,
          update: {
            $set: listingData,
          },
          upsert: true,
        },
      });
    }

    console.log(`Executing bulkWrite for ${operations.length} operations in batches of 500...`);
    const batchSize = 500;
    for (let b = 0; b < operations.length; b += batchSize) {
      const batch = operations.slice(b, b + batchSize);
      const res = await Property.bulkWrite(batch);
      console.log(`Batch ${Math.floor(b / batchSize) + 1} completed: upserted=${res.upsertedCount}, modified=${res.modifiedCount}`);
    }

    const totalCount = await Property.countDocuments();
    console.log(`\nDONE! Total properties in database: ${totalCount}`);

    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

runSeed();
