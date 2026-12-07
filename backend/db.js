import 'dotenv/config';
import { MongoClient } from 'mongodb';

export async function connectDatabase() {
  if (!process.env.MONGO_URI) return null;
  const client = new MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    return { client, db: client.db(process.env.MONGO_DB || 'japanese-reading-aide') };
  } catch (error) {
    await client.close();
    throw error;
  }
}

export async function createUserIndexes(db) {
  await Promise.all([
    db.collection('study_sessions').createIndex({ owner: 1, completedAt: -1 }),
    db.collection('readings').createIndex({ owner: 1, createdAt: -1 }),
    db.collection('vocabulary').createIndex({ owner: 1, wordId: 1 }, { unique: true }),
  ]);
}
