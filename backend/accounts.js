import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const sessionLifetime = 30 * 24 * 60 * 60 * 1000;
const digest = (value) => createHash('sha256').update(value).digest('hex');
const cookieOptions = { httpOnly: true, sameSite: 'strict', path: '/api',
  secure: process.env.SECURE_COOKIES === 'true' };
const tokenFrom = (req) => req.headers.cookie?.match(/(?:^|;\s*)jra_session=([a-f0-9]{64})(?:;|$)/)?.[1];

export async function configureAccounts(api, db, { localProfiles }) {
  const accounts = db?.collection('accounts');
  const sessions = db?.collection('account_sessions');
  if (db) {
    await accounts.createIndex({ username: 1 }, { unique: true });
    await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await db.collection('account_attempts').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  }

  api.use(async (req, _res, next) => {
    const token = tokenFrom(req);
    const session = token && await sessions?.findOne({
      _id: digest(token), expiresAt: { $gt: new Date() },
    });
    if (session) {
      req.account = session.username;
      req.owner = session.owner;
    }
    next();
  });

  api.get('/account', (req, res) => res.json({
    username: req.account ?? null, available: Boolean(db), localProfiles,
  }));

  async function openSession(req, res, account) {
    const token = randomBytes(32).toString('hex');
    const previous = tokenFrom(req);
    if (previous) await sessions.deleteOne({ _id: digest(previous) });
    await sessions.insertOne({ _id: digest(token), username: account.username, owner: account.owner,
      expiresAt: new Date(Date.now() + sessionLifetime) });
    res.cookie('jra_session', token, { ...cookieOptions, maxAge: sessionLifetime });
    res.json({ username: account.username });
  }

  for (const action of ['register', 'login']) {
    api.post('/account/' + action, async (req, res) => {
      if (!db) return res.status(503).json({ error: 'Accounts require MongoDB.' });
      const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
      const password = req.body?.password;
      if (!/^[a-z0-9_]{3,32}$/.test(username) || typeof password !== 'string' ||
          password.length < 12 || password.length > 128) {
        return res.status(400).json({ error: 'Use a 3–32 character username and a 12–128 character password.' });
      }
      const now = Date.now();
      const attempts = db.collection('account_attempts');
      const window = Math.floor(now / 900000);
      const expiresAt = new Date((window + 1) * 900000);
      for (const key of ['ip:' + req.ip, 'user:' + username]) {
        const attempt = await attempts.findOneAndUpdate({ _id: key + ':' + window },
          { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
          { upsert: true, returnDocument: 'after' });
        if (attempt.count > (key.startsWith('ip:') ? 40 : 10)) {
          return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
        }
      }
      const account = await accounts.findOne({ username });
      const salt = account?.salt ?? randomBytes(16).toString('hex');
      const hash = await derive(password, salt, 64);
      if (action === 'login') {
        if (!account || !timingSafeEqual(hash, Buffer.from(account.hash, 'hex'))) {
          return res.status(401).json({ error: 'Incorrect username or password.' });
        }
        return openSession(req, res, account);
      }

      const newAccount = { username, salt, hash: hash.toString('hex'),
        owner: randomBytes(32).toString('hex') };
      try {
        await accounts.insertOne(newAccount);
      } catch (error) {
        if (error.code === 11000) return res.status(409).json({ error: 'That username is already in use.' });
        throw error;
      }
      await openSession(req, res, newAccount);
    });
  }

  api.post('/account/logout', async (req, res) => {
    const token = tokenFrom(req);
    if (token) await sessions?.deleteOne({ _id: digest(token) });
    res.clearCookie('jra_session', cookieOptions).sendStatus(204);
  });
}
