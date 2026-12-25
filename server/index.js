import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { config } from './config.js';
import { initializeDatabase } from './seed.js';
import publicRoutes from './routes/public.js';
import customerRoutes from './routes/customer.js';
import adminRoutes from './routes/admin.js';

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

app.use(express.json({ limit: '10mb' }));

// API routes
app.use('/api', publicRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin', adminRoutes);

// Serve built Vite storefront whenever dist/ exists
const distPath = config.distDir || path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  console.warn(`[server] dist folder not found at ${distPath}. Run "npm run build" first.`);
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = Number(config.port || 4000);

initializeDatabase()
  .then(() => {
    app.listen(port, '127.0.0.1', () => {
      console.log(`Ali Lace API server listening on http://127.0.0.1:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database and start server:', err);
    process.exit(1);
  });