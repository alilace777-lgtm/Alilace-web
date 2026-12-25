import crypto from 'node:crypto';
import { config } from './config.js';
import { db, runMigrations } from './db.js';
import { hashPassword } from './security.js';
import * as settingsMod from '../src/data/initialSettings.js';
import * as productsMod from '../src/data/initialProducts.js';

const initialSettings =
  settingsMod.initialSettings ||
  settingsMod.INITIAL_SETTINGS ||
  settingsMod.default ||
  Object.values(settingsMod).find((v) => v && typeof v === 'object' && !Array.isArray(v)) ||
  {};

const initialProducts =
  productsMod.initialProducts ||
  productsMod.INITIAL_PRODUCTS ||
  productsMod.default ||
  Object.values(productsMod).find((v) => Array.isArray(v)) ||
  [];

function upsertSettings() {
  const stmt = db.prepare(`
    INSERT INTO settings (key, value)
    VALUES (?, ?)
    ON CONFLICT(key) DO NOTHING
  `);

  const entries = Object.entries(initialSettings || {});
  for (const [key, value] of entries) {
    stmt.run(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
}

function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (count > 0 || !Array.isArray(initialProducts)) return;

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, sku, name, category, description, price_per_yard, stock_yards,
      unit, color, swatch_key, image_url, is_featured, is_new_arrival, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const tx = db.transaction(() => {
    for (const p of initialProducts) {
      stmt.run(
        String(p.id || crypto.randomUUID()),
        String(p.sku || p.id || `AL-${Math.floor(1000 + Math.random() * 9000)}`),
        String(p.name || 'Untitled Lace'),
        String(p.category || 'Trims'),
        String(p.description || ''),
        Math.round(Number(p.pricePerYard ?? p.price ?? 0)),
        Number(p.stockYards ?? p.stock ?? 50),
        String(p.unit || 'yard'),
        String(p.color || ''),
        String(p.swatchKey || p.swatch || ''),
        String(p.imageUrl || p.image || ''),
        p.isFeatured || p.featured ? 1 : 0,
        p.isNewArrival || p.newArrival ? 1 : 0,
        1
      );
    }
  });
  tx();
}

async function seedAdmin() {
  const adminEmail = (config.adminSeedEmail || '').trim().toLowerCase();
  const adminPassword = (config.adminSeedPassword || '').trim();
  const adminName = (config.adminSeedName || 'Ali Lace Admin').trim();

  if (!adminEmail || !adminPassword) {
    console.warn(
      '[Seed] ADMIN_EMAIL or ADMIN_PASSWORD not set in .env — skipping automatic admin account creation.'
    );
    return;
  }

  const passwordHash = await hashPassword(adminPassword);
  const existingByEmail = db
    .prepare('SELECT id FROM users WHERE email = ? AND role = ?')
    .get(adminEmail, 'admin');

  if (existingByEmail) {
    db.prepare(`
      UPDATE users
      SET name = ?, password_hash = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(adminName, passwordHash, existingByEmail.id);
    console.log(`[Seed] Updated admin credentials for ${adminEmail}`);
    return;
  }

  db.prepare(`
    INSERT INTO users (id, role, name, email, phone, city, address, password_hash)
    VALUES (?, 'admin', ?, ?, '', 'Lahore', '', ?)
  `).run(`admin-${crypto.randomUUID().slice(0, 8)}`, adminName, adminEmail, passwordHash);
  console.log(`[Seed] Created admin account for ${adminEmail}`);
}

export async function initializeDatabase() {
  runMigrations();
  upsertSettings();
  seedProducts();
  await seedAdmin();
}

// Allow running directly via `npm run db:init`
const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('server/seed.js');

if (isDirectRun) {
  initializeDatabase()
    .then(() => {
      console.log(`Database initialized successfully at ${config.dbPath}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}