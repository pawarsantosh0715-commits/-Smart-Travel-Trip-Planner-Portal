import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import {
  User,
  Admin,
  Destination,
  Package,
  Itinerary,
  CustomItinerary,
  Booking,
} from '../models/index.js';
import Session from '../models/Session.js';
import { seed } from './seed.js';

const ALL_MODELS = [
  User,
  Admin,
  Destination,
  Package,
  Itinerary,
  CustomItinerary,
  Booking,
  Session,
];

async function migrateLive() {
  const shouldSeed = process.argv.includes('--seed');

  const conn = await connectDB();
  const db = conn.connection.db;

  // Ensure every schema collection exists and has its latest indexes applied
  for (const Model of ALL_MODELS) {
    await Model.createCollection().catch(() => {});
    await Model.syncIndexes();
  }

  if (shouldSeed) {
    // seed() connects/upserts catalog data and disconnects at the end, so reconnect to inspect
    await seed();
    await connectDB();
  }

  const activeDb = mongoose.connection.db || db;
  const collections = await activeDb.listCollections().toArray();
  const report = [];

  for (const colInfo of collections.sort((a, b) => a.name.localeCompare(b.name))) {
    const col = activeDb.collection(colInfo.name);
    const [documentCount, indexes] = await Promise.all([
      col.countDocuments(),
      col.indexes(),
    ]);
    report.push({
      collection: colInfo.name,
      documentCount,
      indexes: indexes.map((idx) => idx.name),
    });
  }

  console.log(
    JSON.stringify(
      {
        migratedAt: new Date().toISOString(),
        host: mongoose.connection.host,
        database: mongoose.connection.name,
        seededCatalog: shouldSeed,
        collections: report,
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
}

migrateLive().catch(async (error) => {
  console.error('Live DB migration failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
