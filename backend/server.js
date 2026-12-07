import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import express from 'express';
import { ObjectId } from 'mongodb';
import ViteExpress from 'vite-express';
import { validateReading } from '../shared/reading.js';
import { configureAccounts } from './accounts.js';
import { analyze } from './analyze.js';
import { enrichVocabulary } from './dictionary.js';
import { connectDatabase, createUserIndexes } from './db.js';

const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const connection = await connectDatabase().catch(() => {
  console.error('MongoDB could not be reached. Check MONGO_URI and restart.');
  process.exit(1);
});
const db = connection?.db;
if (db) await createUserIndexes(db);

const app = express();
app.disable('x-powered-by');
const api = express.Router();
app.use('/api', api);

api.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD'].includes(req.method) && req.get('X-Reading-Aide') !== '1') {
    return res.status(403).json({ error: 'This request must come from the Reading Aide app.' });
  }
  next();
});
api.use(express.json({ limit: '7mb' }));
api.use((req, res, next) => {
  const cookie = req.headers.cookie?.match(/(?:^|;\s*)jra_profile=([a-f0-9]{64})(?:;|$)/)?.[1];
  const profile = cookie ?? randomBytes(32).toString('hex');
  if (!cookie) res.cookie('jra_profile', profile, {
    httpOnly: true, sameSite: 'strict', secure: process.env.SECURE_COOKIES === 'true',
    maxAge: 365 * 24 * 60 * 60 * 1000, path: '/api',
  });
  req.owner = createHash('sha256').update(profile).digest('hex');
  next();
});

const localProfiles = process.env.ALLOW_LOCAL_PROFILES !== 'false' && !production;
await configureAccounts(api, db, { localProfiles });

function readingInput(req, res, next) {
  try {
    req.reading = validateReading(req.body);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  next();
}

api.post('/analyze', readingInput, async (req, res) => {
  res.json(await analyze(req.reading, db));
});

api.use(['/readings', '/vocabulary', '/study-sessions'], (req, res, next) => {
  if (!db) return res.status(503).json({ error: 'Saving and study progress require MongoDB. Set MONGO_URI and restart the app.' });
  if (!req.account && !localProfiles) return res.status(401).json({ error: 'Sign in from Account to access your saved work.' });
  next();
});

const readingKey = (req) => /^[a-f0-9]{24}$/i.test(req.params.id)
  ? { owner: req.owner, _id: new ObjectId(req.params.id) }
  : null;

api.get('/readings', async (req, res) => {
  res.json(await db.collection('readings').find({ owner: req.owner })
    .project({ title: 1, createdAt: 1, favorite: 1, status: 1, 'vocabulary.id': 1, 'vocabulary.frequency': 1 })
    .sort({ createdAt: -1 }).toArray());
});

api.post('/readings', readingInput, async (req, res) => {
  const reading = await analyze(req.reading, db);
  const createdAt = new Date();
  const vocabulary = reading.vocabulary.map(({ id, frequency }) => ({ id, frequency }));
  const { insertedId } = await db.collection('readings').insertOne({
    ...req.reading, vocabulary, owner: req.owner, createdAt,
  });
  res.status(201).json({ _id: insertedId });
});

api.get('/readings/:id', async (req, res) => {
  const key = readingKey(req);
  const reading = key && await db.collection('readings').findOne(key, { projection: { owner: 0 } });
  if (!reading) return res.status(404).json({ error: 'Reading not found.' });
  const { _id, title, text, createdAt, favorite = false, status = 'unread' } = reading;
  res.json({ ...await analyze({ title, text }, db), _id, createdAt, favorite, status });
});

api.patch('/readings/:id', async (req, res) => {
  const key = readingKey(req);
  if (!key) return res.status(404).json({ error: 'Reading not found.' });
  const { title, text, favorite, status } = req.body ?? {};
  const changes = {};
  if (favorite !== undefined && typeof favorite !== 'boolean' ||
      status !== undefined && !['unread', 'reading', 'finished'].includes(status)) {
    return res.status(400).json({ error: 'Invalid favorite or reading status.' });
  }
  if (favorite !== undefined) changes.favorite = favorite;
  if (status !== undefined) changes.status = status;
  if (title !== undefined || text !== undefined) {
    let input;
    try {
      input = validateReading({ title, text });
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    const reading = await analyze(input, db);
    Object.assign(changes, input, { vocabulary: reading.vocabulary.map(({ id, frequency }) => ({ id, frequency })) });
  }
  if (!Object.keys(changes).length) return res.status(400).json({ error: 'No reading changes supplied.' });
  const result = await db.collection('readings').updateOne(key, { $set: changes });
  if (!result.matchedCount) return res.status(404).json({ error: 'Reading not found.' });
  res.sendStatus(204);
});

api.delete('/readings/:id', async (req, res) => {
  const key = readingKey(req);
  const result = key && await db.collection('readings').deleteOne(key);
  if (!result?.deletedCount) return res.status(404).json({ error: 'Reading not found.' });
  res.sendStatus(204);
});

const validWordId = (id) => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id);

function vocabularyWord(word) {
  if (!word || !validWordId(word.id) || typeof word.word !== 'string' || !word.word ||
      word.word.length > 256 || typeof word.pos !== 'string' ||
      createHash('sha256').update(JSON.stringify([word.word, word.pos])).digest('hex') !== word.id) return null;
  return {
    id: word.id, word: word.word, pos: word.pos.slice(0, 30),
    reading: typeof word.reading === 'string' ? word.reading.slice(0, 256) : '',
    meaning: typeof word.meaning === 'string' ? word.meaning.slice(0, 3000) : '',
  };
}

api.get('/vocabulary', async (req, res) => {
  const words = await db.collection('vocabulary').find({ owner: req.owner })
    .project({ _id: 0, owner: 0, wordId: 0 }).sort({ createdAt: 1 }).toArray();
  const missing = words.filter((word) => !word.meaning);
  if (missing.length) {
    const lookup = missing.map((word) => ({ ...word }));
    await enrichVocabulary(db, lookup);
    lookup.forEach((entry, index) => {
      missing[index].meaning = entry.meaning;
      missing[index].reading ||= entry.reading;
    });
  }
  res.json(words);
});

api.post('/vocabulary', async (req, res) => {
  const { words, known } = req.body ?? {};
  if (!Array.isArray(words) || !words.length || words.length > 250 ||
      (known !== undefined && typeof known !== 'boolean')) {
    return res.status(400).json({ error: 'Supply between 1 and 250 words and an optional known status.' });
  }
  const cards = words.map(vocabularyWord);
  if (cards.some((card) => !card)) return res.status(400).json({ error: 'Invalid vocabulary item.' });
  const unique = new Map(cards.map((card) => [card.id, card]));
  const collection = db.collection('vocabulary');
  // On a duplicate-key race, the other request has already inserted the document.
  for (const card of unique.values()) {
    const filter = { owner: req.owner, wordId: card.id };
    const update = {
      $set: known === undefined ? {} : { known },
      $setOnInsert: { ...card, createdAt: new Date(), ...(known === undefined ? { known: false } : {}) },
    };
    try {
      await collection.updateOne(filter, update, { upsert: true });
    } catch (error) {
      if (error.code !== 11000) throw error;
      await collection.updateOne(filter, update);
    }
  }
  res.sendStatus(204);
});

api.post('/vocabulary/manual', async (req, res) => {
  const { word, pos, reading, meaning } = req.body ?? {};
  const identity = [word, pos].map((value) => typeof value === 'string' ? value.trim() : '');
  if (!identity[0] || !identity[1] || identity[1].length > 30) {
    return res.status(400).json({ error: 'Enter a word and its part of speech.' });
  }
  const id = createHash('sha256').update(JSON.stringify(identity)).digest('hex');
  const card = vocabularyWord({ id, word: identity[0], pos: identity[1], reading, meaning });
  if (!card) return res.status(400).json({ error: 'Invalid vocabulary item.' });
  try {
    await db.collection('vocabulary').insertOne({ ...card, owner: req.owner, wordId: id,
      known: false, createdAt: new Date() });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'This word is already in your vocabulary.' });
    throw error;
  }
  res.status(201).json({ id });
});

api.patch('/vocabulary/:id', async (req, res) => {
  const { known, reading, meaning, word, pos } = req.body ?? {};
  const changes = {};
  for (const [key, value, limit] of [['reading', reading, 256], ['meaning', meaning, 3000]]) {
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.length > limit) return res.status(400).json({ error: 'Invalid vocabulary text.' });
    changes[key] = value.trim();
  }
  if (word !== undefined || pos !== undefined) {
    if (typeof word !== 'string' || typeof pos !== 'string' || !word.trim() || !pos.trim() ||
        word.trim().length > 256 || pos.trim().length > 30) {
      return res.status(400).json({ error: 'Enter a valid word and part of speech.' });
    }
    changes.word = word.trim();
    changes.pos = pos.trim();
    changes.id = createHash('sha256').update(JSON.stringify([changes.word, changes.pos])).digest('hex');
    changes.wordId = changes.id;
  }
  if (known !== undefined && typeof known === 'boolean') changes.known = known;
  if (!validWordId(req.params.id) || !Object.keys(changes).length ||
      known !== undefined && typeof known !== 'boolean') {
    return res.status(400).json({ error: 'Invalid vocabulary changes.' });
  }
  try {
    const result = await db.collection('vocabulary').updateOne(
      { owner: req.owner, wordId: req.params.id }, { $set: changes });
    if (!result.matchedCount) return res.status(404).json({ error: 'Word not found.' });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'This word is already in your vocabulary.' });
    throw error;
  }
  res.sendStatus(204);
});

api.delete('/vocabulary/:id', async (req, res) => {
  const result = await db.collection('vocabulary').deleteOne({ owner: req.owner, wordId: req.params.id });
  if (!result.deletedCount) return res.status(404).json({ error: 'Word not found.' });
  res.sendStatus(204);
});

api.get('/study-sessions', async (req, res) => {
  const sessions = db.collection('study_sessions');
  const progress = await sessions.aggregate([{ $match: { owner: req.owner } }, { $group: {
    _id: null, sessions: { $sum: 1 }, reviewed: { $sum: '$reviewed' }, correct: { $sum: '$correct' },
  } }]).next();
  const recent = await sessions.find({ owner: req.owner }).project({ owner: 0, answers: 0 })
    .sort({ completedAt: -1 }).limit(20).toArray();
  res.json({ progress, recent });
});

api.post('/study-sessions', async (req, res) => {
  const { id, answers } = req.body ?? {};
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id) ||
      !Array.isArray(answers) || !answers.length || answers.length > 10000 ||
      answers.some((answer) => !validWordId(answer?.id) || typeof answer.correct !== 'boolean') ||
      new Set(answers.map((answer) => answer.id)).size !== answers.length) {
    return res.status(400).json({ error: 'Invalid study session.' });
  }
  const sessions = db.collection('study_sessions');
  const key = { _id: req.owner + ':' + id };
  if (await sessions.findOne(key)) return res.sendStatus(204);
  const cards = db.collection('vocabulary');
  const ids = answers.map((answer) => answer.id);
  const words = await cards.find({ owner: req.owner, wordId: { $in: ids } }).toArray();
  if (words.length !== ids.length) return res.status(409).json({ error: 'The study deck has changed. Start a new session.' });
  const correct = answers.filter((answer) => answer.correct).length;
  const missedIds = new Set(answers.filter((answer) => !answer.correct).map((answer) => answer.id));
  const missed = words.filter((word) => missedIds.has(word.id))
    .map(({ id, word }) => ({ id, word }));
  await sessions.updateOne(key, { $setOnInsert: { owner: req.owner, completedAt: new Date(),
    reviewed: answers.length, correct, missed } }, { upsert: true });
  res.sendStatus(204);
});

api.use((_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
api.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 413) return res.status(413).json({ error: 'Request is too large.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  console.error(error.name);
  res.status(500).json({ error: 'The server could not complete this request.' });
});

ViteExpress.config({ mode: production ? 'production' : 'development' });
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const server = createServer(app);
try {
  await ViteExpress.bind(app, server);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
} catch (error) {
  await connection?.client.close();
  console.error(`Reading Aide could not start: ${error.message}`);
  process.exit(1);
}
console.log(`Reading Aide is running at http://${host}:${server.address().port}.`);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(async () => {
    await connection?.client.close();
    process.exit(0);
  }));
}
