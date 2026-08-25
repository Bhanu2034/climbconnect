import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { verifyDatabase, closeDatabase } from './db/driver.js';
import api from './routes/api.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: env.clientOrigin === '*' ? true : env.clientOrigin }));
app.use(express.json());
app.use(morgan('tiny'));
app.use('/api', api);

const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*splat', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(503).json({
    error: 'Database or server error',
    message: 'ClimbConnect could not complete that request. Check the database connection and try again.'
  });
});

const server = app.listen(env.port, async () => {
  try {
    await verifyDatabase();
    console.log(`ClimbConnect API running on http://localhost:${env.port}`);
    console.log('CognoDB connection verified.');
  } catch (error) {
    console.error('Server started, but CognoDB is unreachable:', error.message);
  }
});

const shutdown = async () => {
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
