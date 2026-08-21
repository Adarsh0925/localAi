import express from 'express';
import path from 'path';
import { apiApp } from './src/server/apiServer';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Mount API routes
app.use(apiApp);

// Serve static frontend in production
const distPath = path.resolve(process.cwd(), 'dist');
app.use(express.static(distPath));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SOVEREIGN AIR-GAP SERVER] Running on port ${PORT}`);
});
