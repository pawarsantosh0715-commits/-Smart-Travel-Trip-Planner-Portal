import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatBackupTimestamp(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-');
}

export async function backupDatabase() {
  const conn = await connectDB();
  const db = conn.connection.db;

  const timestamp = formatBackupTimestamp();
  const backupRoot = path.resolve(__dirname, '../../backups', timestamp);
  await fs.mkdir(backupRoot, { recursive: true });

  const collections = await db.listCollections().toArray();
  const collectionSummaries = [];

  for (const colInfo of collections.sort((a, b) => a.name.localeCompare(b.name))) {
    const name = colInfo.name;
    const collection = db.collection(name);
    const [documents, indexes] = await Promise.all([
      collection.find({}).toArray(),
      collection.indexes(),
    ]);

    const filePath = path.join(backupRoot, `${name}.json`);
    await fs.writeFile(
      filePath,
      JSON.stringify({ collection: name, indexes, documents }, null, 2),
      'utf8'
    );

    collectionSummaries.push({
      collection: name,
      documentCount: documents.length,
      indexes: indexes.map((idx) => idx.name),
      file: `${name}.json`,
    });
  }

  const manifest = {
    createdAt: new Date().toISOString(),
    database: conn.connection.name,
    host: conn.connection.host,
    totalCollections: collectionSummaries.length,
    totalDocuments: collectionSummaries.reduce((sum, c) => sum + c.documentCount, 0),
    collections: collectionSummaries,
  };

  await fs.writeFile(
    path.join(backupRoot, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  console.log(`Backup created at: ${backupRoot}`);
  console.log(JSON.stringify(manifest, null, 2));

  await mongoose.disconnect();
  return { backupRoot, manifest };
}

backupDatabase().catch(async (error) => {
  console.error('Database backup failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
