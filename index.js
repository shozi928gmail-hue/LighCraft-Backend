import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { createMinecraftServer, listServers } from './pterodactyl.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.origins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '20kb' }));

app.get('/health', (_req, res) => res.json({
  ok: true,
  service: 'LighCraft Backend',
  mode: 'pterodactyl-bridge'
}));

// All /api routes require a private key. This is a starter gate, not a user-account system.
app.use('/api', (req, res, next) => {
  const supplied = req.get('x-lighcraft-key') || '';
  if (supplied.length !== config.apiKey.length ||
      !Buffer.from(supplied).equals(Buffer.from(config.apiKey))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

app.get('/api/servers', async (_req, res) => {
  try {
    res.json({ servers: await listServers() });
  } catch (error) {
    console.error('List servers failed:', error.message);
    res.status(502).json({ error: 'Could not load servers from the game panel.' });
  }
});

app.post('/api/servers', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const version = typeof req.body?.version === 'string' ? req.body.version.trim() : '';
  const ramMb = Number(req.body?.ramMb);

  if (!name || name.length > 40) {
    return res.status(400).json({ error: 'Server name must be 1–40 characters.' });
  }
  if (!/^\d+\.\d+(\.\d+)?$/.test(version)) {
    return res.status(400).json({ error: 'Invalid Minecraft version format.' });
  }
  if (!Number.isInteger(ramMb) || ramMb < config.minRam || ramMb > config.maxRam) {
    return res.status(400).json({ error: `RAM must be between ${config.minRam} and ${config.maxRam} MB.` });
  }

  try {
    const server = await createMinecraftServer({ name, ramMb, version });
    res.status(201).json({ server });
  } catch (error) {
    console.error('Create server failed:', error.message);
    res.status(502).json({
      error: 'Pterodactyl could not create the server. Check panel configuration, egg, user, allocation and API permissions.'
    });
  }
});

app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed by CORS') {
    return res.status(403).json({ error: error.message });
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`LighCraft Backend listening on port ${config.port}`);
});
