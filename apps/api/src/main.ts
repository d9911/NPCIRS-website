import { app } from './app.js';
import { env } from './config.js';
import { closeDb, migrate } from './db/pool.js';

await migrate();

const server = app.listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT}`));

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void closeDb().finally(() => process.exit(0)));
  });
}
