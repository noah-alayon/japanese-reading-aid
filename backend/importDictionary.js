import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { connectDatabase } from './db.js';
import { dictionaryEntry } from './dictionary.js';

async function importDictionary(path) {
  const contents = await readFile(path);
  const json = path.endsWith('.gz') ? gunzipSync(contents) : contents;
  const source = JSON.parse(json.toString('utf8'));
  if (!Array.isArray(source.words) || !source.words.length) throw new Error('Expected jmdict-simplified JSON.');
  const connection = await connectDatabase();
  if (!connection) throw new Error('Set MONGO_URI before importing.');
  const { db, client } = connection;
  const collection = db.collection('jmdict_' + randomUUID().replaceAll('-', ''));
  let count = 0;
  try {
    for (let start = 0; start < source.words.length; start += 1000) {
      const entries = source.words.slice(start, start + 1000).map(dictionaryEntry)
        .filter((entry) => entry.senses.length);
      if (entries.length) await collection.insertMany(entries);
      count += entries.length;
    }
    if (!count) throw new Error('The supplied dictionary contains no English glosses.');
    await collection.createIndex({ spellings: 1 });
    await collection.createIndex({ readings: 1 });
    await db.collection('dictionary_metadata').updateOne({ _id: 'jmdict' }, {
      $set: { collection: collection.collectionName, count, version: source.version ?? null, importedAt: new Date() },
    }, { upsert: true });
    console.log(`Imported ${count} English entries into ${collection.collectionName}.`);
  } finally {
    await client.close();
  }
}

try {
  const bundledDictionary = new URL('../data/jmdict-eng-3.6.2.json.gz', import.meta.url);
  await importDictionary(process.argv[2] ?? fileURLToPath(bundledDictionary));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
