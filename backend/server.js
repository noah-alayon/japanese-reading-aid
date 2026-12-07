import { createServer } from 'node:http';
import ViteExpress from 'vite-express';
import app, { connection, production } from '../app.js';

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
