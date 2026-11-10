const fs = require('fs');
const path = require('path');
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config({ path: path.join(__dirname, '../.env') });
const cloudinary = require('cloudinary').v2;
const mongoose = require('mongoose');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Master Authentic Ethiopian Standard Images (Non-luxury)
const BASE_BRAIN_DIR = '/home/nati/.gemini/antigravity/brain/5ffd4566-a92c-414b-93bc-0aec6986b2c3';

const CATEGORY_ASSETS = {
  homes: [
    path.join(BASE_BRAIN_DIR, 'ethiopian_modest_home_1794313350257.jpg'),
    path.join(BASE_BRAIN_DIR, 'ethiopian_regional_family_home_png_1794315360952.jpg'),
    path.join(BASE_BRAIN_DIR, 'ethiopian_regional_stone_house_1794315511332.jpg'),
  ],
  warehouses: [
    path.join(BASE_BRAIN_DIR, 'ethiopian_commercial_warehouse_1794315287137.jpg'),
    path.join(BASE_BRAIN_DIR, 'ethiopian_wholesale_grain_depot_1794315433137.jpg'),
    path.join(BASE_BRAIN_DIR, 'ethiopian_warehouse_storage_shed_1794315558545.jpg'),
  ],
  cars: [
    path.join(BASE_BRAIN_DIR, 'ethiopian_standard_car_corolla_1794315290183.jpg'),
    path.join(BASE_BRAIN_DIR, 'toyota_vitz_ethiopia_1794315387583.jpg'),
    path.join(BASE_BRAIN_DIR, 'ethiopian_minibus_taxi_png_1794315306970.jpg'),
  ],
};

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '_');
}

// Deterministic PRNG for reproducible random distribution
function createRng(seed = 123456789) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Generate realistic Ethiopian titles & descriptions
function getListingDetails(category, amharicCity, englishCity, rng) {
  const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;

  if (category === 'homes') {
    const titles = [
      `በ${amharicCity} የሚከራይ ምቹ የመኖሪያ ቤት`,
      `ባለ 2 መኝታ ምቹ የመኖሪያ ቤት በ${amharicCity}`,
      `ግቢ ያለው ቆንጆ ቤት በ${amharicCity}`,
      `ለቤተሰብ የሚስማማ የመኖሪያ ቤት በ${amharicCity}`,
    ];
    const prices = [6500, 7500, 9000, 11000, 13500, 16000];
    const title = titles[randInt(0, titles.length - 1)];
    const price = prices[randInt(0, prices.length - 1)];
    const description = `በ${amharicCity} (${englishCity}) ሰፈር ውስጥ የሚገኝ፣ ቆርቆሮ ጣሪያ እና ግቢ ያለው ምቹ የኢትዮጵያ መደበኛ የመኖሪያ ቤት። ውሃ እና መብራት የተሟላለት፣ ለመኖሪያ ምቹ አካባቢ።`;
    return { title, price, description };
  } else if (category === 'warehouses') {
    const titles = [
      `በ${amharicCity} የሚከራይ ሰፊ መጋዘን`,
      `የዕቃና ምርት ማከማቻ አስተማማኝ መጋዘን በ${amharicCity}`,
      `የንግድ እና የሸቀጥ ማከማቻ መጋዘን በ${amharicCity}`,
      `ለተሽከርካሪ የሚመች መጋዘን በ${amharicCity}`,
    ];
    const prices = [18000, 22000, 26000, 32000, 38000, 45000];
    const title = titles[randInt(0, titles.length - 1)];
    const price = prices[randInt(0, prices.length - 1)];
    const description = `በ${amharicCity} (${englishCity}) የንግድ ቀጠና ውስጥ የሚገኝ ጠንካራ የቆርቆሮ እና ሲሚንቶ መጋዘን (Warehouse)። ለጅምላ ንግድ፣ ለእህልና ለተለያዩ ዕቃዎች ማከማቻ ምቹ፣ የመኪና መጫኛና ማውረጃ ያለው።`;
    return { title, price, description };
  } else {
    // cars
    const titles = [
      `በ${amharicCity} ለኪራይ የቀረበ መኪና (Toyota Corolla / Vitz)`,
      `ለቀን እና ለወር ኪራይ የሚሆን መኪና በ${amharicCity}`,
      `ምቹ እና አነስተኛ ነዳጅ ቆጣቢ መኪና በ${amharicCity}`,
      `በ${amharicCity} የሚከራይ የከተማ መኪና`,
    ];
    const prices = [2500, 3000, 3500, 2800, 3200];
    const title = titles[randInt(0, titles.length - 1)];
    const price = prices[randInt(0, prices.length - 1)];
    const description = `በ${amharicCity} (${englishCity}) ለዕለታዊ ወይም ለወርሃዊ ኪራይ የቀረበ ንጹህ እና አስተማማኝ የኢትዮጵያ መደበኛ መኪና (Toyota Corolla / Vitz / Minibus)። ለከተማ ውስጥ እና ለጉዞ ምቹ።`;
    return { title, price, description };
  }
}

async function uploadFileWithRetry(filePath, options, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await cloudinary.uploader.upload(filePath, options);
      return res;
    } catch (err) {
      if (attempt === retries) throw err;
      console.warn(`Retry ${attempt}/${retries} for ${options.public_id}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function run() {
  console.log('--- Starting Ethiopian Cities Property Images Upload ---');

  // Verify master images exist
  for (const [cat, files] of Object.entries(CATEGORY_ASSETS)) {
    for (const f of files) {
      if (!fs.existsSync(f)) {
        throw new Error(`Master file missing for ${cat}: ${f}`);
      }
    }
  }
  console.log('All 9 authentic Ethiopian master images verified.');

  const locationsFile = path.join(__dirname, '../constants/locationTranslations.json');
  const locationMap = JSON.parse(fs.readFileSync(locationsFile, 'utf8'));
  const cities = Object.entries(locationMap); // [[amharic, english], ...]
  const totalCities = cities.length;
  console.log(`Loaded ${totalCities} cities from locationTranslations.json`);

  // Distribute exactly 1/3 homes, 1/3 warehouses, 1/3 cars
  const rng = createRng(20261110);
  const categoriesPool = [];
  const perCat = Math.floor(totalCities / 3);
  for (let i = 0; i < perCat; i++) categoriesPool.push('homes');
  for (let i = 0; i < perCat; i++) categoriesPool.push('warehouses');
  while (categoriesPool.length < totalCities) categoriesPool.push('cars');

  // Fisher-Yates shuffle
  for (let i = categoriesPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [categoriesPool[i], categoriesPool[j]] = [categoriesPool[j], categoriesPool[i]];
  }

  const categoryCounts = { homes: 0, warehouses: 0, cars: 0 };
  categoriesPool.forEach((c) => categoryCounts[c]++);
  console.log('Category distribution:', categoryCounts);

  const cityAssignments = cities.map(([amharic, english], idx) => {
    const category = categoriesPool[idx];
    const variantIdx = idx % CATEGORY_ASSETS[category].length;
    const sourceImagePath = CATEGORY_ASSETS[category][variantIdx];
    const slug = slugify(english) || `city_${idx}`;
    return {
      index: idx + 1,
      amharic,
      english,
      slug,
      category,
      sourceImagePath,
      variantIdx,
    };
  });

  const cityImagesResult = {};
  const CONCURRENCY = 6;
  let completed = 0;

  console.log(`Starting Cloudinary uploads (${CONCURRENCY} concurrent workers)...`);

  for (let i = 0; i < cityAssignments.length; i += CONCURRENCY) {
    const batch = cityAssignments.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (item) => {
        const publicId = `city_${item.slug}_${item.category}`;
        const uploadOptions = {
          folder: 'home-renting-app/cities',
          public_id: publicId,
          tags: ['ethiopian-property', item.category, item.slug],
          overwrite: true,
          resource_type: 'image',
          context: `city=${encodeURIComponent(item.english)}|category=${item.category}|amharic=${encodeURIComponent(item.amharic)}`,
        };

        const uploadRes = await uploadFileWithRetry(item.sourceImagePath, uploadOptions);
        completed++;

        const listing = getListingDetails(item.category, item.amharic, item.english, rng);

        cityImagesResult[item.amharic] = {
          english: item.english,
          slug: item.slug,
          category: item.category,
          publicId: uploadRes.public_id,
          imageUrl: uploadRes.secure_url,
          title: listing.title,
          description: listing.description,
          price: listing.price,
        };

        if (completed % 20 === 0 || completed === totalCities) {
          console.log(`Uploaded ${completed}/${totalCities} (${Math.round((completed / totalCities) * 100)}%)`);
        }
      })
    );
  }

  // Save persistent JSON dictionary
  const outputPath = path.join(__dirname, '../constants/cityPropertyImages.json');
  fs.writeFileSync(outputPath, JSON.stringify(cityImagesResult, null, 2), 'utf8');
  console.log(`Saved complete city image mappings to ${outputPath}`);

  // Connect to MongoDB and seed/update property listings
  console.log('Connecting to MongoDB Atlas to update property listings...');
  await mongoose.connect(process.env.MONGODB_URI);
  const Property = require('../models/Property');
  const User = require('../models/User');

  // Find owner: ashenafinatnael985@gmail.com
  let owner = await User.findOne({ email: 'ashenafinatnael985@gmail.com' });
  if (!owner) {
    owner = await User.findOne({});
  }
  console.log(`Assigning properties to owner: ${owner.name} (${owner.email})`);

  let dbUpdated = 0;
  let dbCreated = 0;

  for (const [amharicCity, info] of Object.entries(cityImagesResult)) {
    const existing = await Property.findOne({ location: amharicCity });
    if (existing) {
      existing.images = [info.imageUrl];
      existing.title = info.title;
      existing.description = info.description;
      existing.price = info.price;
      existing.isAvailable = true;
      await existing.save();
      dbUpdated++;
    } else {
      await Property.create({
        title: info.title,
        description: info.description,
        price: info.price,
        location: amharicCity,
        images: [info.imageUrl],
        owner: owner._id,
        isAvailable: true,
        averageRating: +(4.2 + (rng() * 0.7)).toFixed(1),
        totalReviews: Math.floor(rng() * 12) + 1,
      });
      dbCreated++;
    }
  }

  console.log(`MongoDB update complete: ${dbUpdated} updated, ${dbCreated} created.`);
  await mongoose.disconnect();
  console.log('--- ALL TASKS COMPLETED SUCCESSFULLY ---');
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
