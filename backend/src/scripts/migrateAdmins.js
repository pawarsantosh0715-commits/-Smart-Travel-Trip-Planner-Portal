import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';

async function migrateAdmins() {
  await connectDB();

  await Admin.createCollection().catch(() => {});
  await Admin.syncIndexes();

  const db = mongoose.connection.db;
  const usersCollection = db.collection('users');
  const adminsCollection = db.collection('admins');

  const existingAdminsInUsers = await usersCollection
    .find({ role: 'admin' })
    .toArray();

  let movedCount = 0;
  for (const adminDoc of existingAdminsInUsers) {
    await adminsCollection.updateOne(
      { email: adminDoc.email },
      { $setOnInsert: adminDoc },
      { upsert: true }
    );
    await usersCollection.deleteOne({ _id: adminDoc._id });
    movedCount += 1;
  }

  const usersCount = await usersCollection.countDocuments();
  const adminsCount = await adminsCollection.countDocuments();

  console.log(
    JSON.stringify({
      movedFromUsersToAdmins: movedCount,
      usersCount,
      adminsCount,
      collections: (await db.listCollections().toArray()).map((c) => c.name).sort(),
    })
  );

  await mongoose.disconnect();
}

migrateAdmins().catch(async (err) => {
  console.error('Migration failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
