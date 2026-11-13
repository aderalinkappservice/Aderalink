require('dotenv').config({ path: __dirname + '/../.env' });
const dns = require('dns');
if (dns.setDefaultResultOrder) dns.setDefaultResultOrder('ipv4first');
const mongoose = require('mongoose');
const User = require('../models/User');
const Property = require('../models/Property');

const TARGET_EMAIL = 'ashenafinatnael985@gmail.com';

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB.');

  const targetUser = await User.findOne({ email: TARGET_EMAIL });
  if (!targetUser) {
    console.error(`Error: User with email ${TARGET_EMAIL} not found!`);
    process.exit(1);
  }
  console.log(`Target user found: ${targetUser.email} (ID: ${targetUser._id})`);

  // Identify genuine user uploads (e.g. properties uploaded to home-renting-app/properties by users)
  const genuineUploadFilter = {
    images: { $regex: 'home-renting-app/properties' }
  };
  const genuineProperties = await Property.find(genuineUploadFilter);
  console.log(`Found ${genuineProperties.length} genuine user-uploaded property:`);
  genuineProperties.forEach(p => {
    console.log(` - ID: ${p._id} | Title: "${p.title}" | Owner: ${p.owner}`);
  });

  const genuineIds = genuineProperties.map(p => p._id);

  // All other properties are mock properties (from cityPropertyImages / seedSublocationProperties)
  // Reassign all of them to TARGET_EMAIL
  const result = await Property.updateMany(
    {
      _id: { $nin: genuineIds },
      owner: { $ne: targetUser._id }
    },
    {
      $set: { owner: targetUser._id }
    }
  );

  console.log(`Reassigned ${result.modifiedCount} mock properties to ${TARGET_EMAIL}.`);

  // Verification: check property counts per user
  const allUsers = await User.find();
  console.log('\n--- Verified Property Counts per User ---');
  for (const u of allUsers) {
    const count = await Property.countDocuments({ owner: u._id });
    console.log(`User: ${u.email.padEnd(36)} | Properties: ${count}`);
  }

  const totalProps = await Property.countDocuments();
  console.log(`\nTotal properties in database: ${totalProps}`);

  await mongoose.connection.close();
  console.log('Done!');
}

run().catch((err) => {
  console.error('Migration error:', err);
  process.exit(1);
});
