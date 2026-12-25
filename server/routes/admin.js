import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import {
  generateSessionToken,
  getCookieOptions,
  hashSessionToken,
  SESSION_COOKIES,
  verifyPassword,
} from '../security.js';
import {
  loginSchema,
  orderStatusSchema,
  productSchema,
  settingsUpdateSchema,
} from '../schemas.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const SESSION_DAYS = 1;

function createAdminSession(res, userId) {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, token_hash, user_id, role, expires_at)
    VALUES (?, ?, ?, 'admin', ?)
  `).run(crypto.randomUUID(), tokenHash, userId, expiresAt);

  res.cookie(SESSION_COOKIES.admin, rawToken, getCookieOptions(SESSION_DAYS * 24 * 60 * 60 * 1000));
}

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid login payload' });
  }

  const { email, password } = parsed.data;
  const admin = db
    .prepare('SELECT * FROM users WHERE email = ? AND role = ? LIMIT 1')
    .get(email, 'admin');

  if (!admin || !(await verifyPassword(password, admin.password_hash))) {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }

  createAdminSession(res, admin.id);
  return res.json({
    admin: { id: admin.id, role: 'admin', name: admin.name, email: admin.email },
  });
});

router.post('/logout', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.admin.sessionId);
  res.clearCookie(SESSION_COOKIES.admin, { path: '/' });
  res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  const { sessionId: _ignored, ...admin } = req.admin;
  res.json({ admin });
});

router.get('/orders', requireAdmin, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json({
    orders: orders.map((order) => ({ ...order, items: itemsStmt.all(order.id) })),
  });
});

router.patch('/orders/:id/status', requireAdmin, (req, res) => {
  const parsed = orderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const result = db
    .prepare('UPDATE orders SET status = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(parsed.data.status, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json({ ok: true, id: req.params.id, status: parsed.data.status });
});

router.get('/products', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  res.json({ products: rows });
});

router.post('/products', requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product' });
  }

  const p = parsed.data;
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO products (
      id, sku, name, category, description, price_per_yard, stock_yards,
      unit, color, swatch_key, image_url, is_featured, is_new_arrival, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, p.sku, p.name, p.category, p.description, p.pricePerYard, p.stockYards,
    p.unit, p.color, p.swatchKey, p.imageUrl,
    p.isFeatured ? 1 : 0, p.isNewArrival ? 1 : 0, p.isActive ? 1 : 0
  );

  res.status(201).json({ id });
});

router.put('/products/:id', requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product' });
  }

  const p = parsed.data;
  const result = db.prepare(`
    UPDATE products
    SET sku = ?, name = ?, category = ?, description = ?, price_per_yard = ?,
        stock_yards = ?, unit = ?, color = ?, swatch_key = ?, image_url = ?,
        is_featured = ?, is_new_arrival = ?, is_active = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    p.sku, p.name, p.category, p.description, p.pricePerYard,
    p.stockYards, p.unit, p.color, p.swatchKey, p.imageUrl,
    p.isFeatured ? 1 : 0, p.isNewArrival ? 1 : 0, p.isActive ? 1 : 0,
    req.params.id
  );

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ ok: true, id: req.params.id });
});

router.delete('/products/:id', requireAdmin, (req, res) => {
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ ok: true });
});

router.put('/settings', requireAdmin, (req, res) => {
  const parsed = settingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid settings payload' });
  }

  const stmt = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);

  const tx = db.transaction(() => {
    for (const [key, value] of Object.entries(parsed.data)) {
      stmt.run(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
  });
  tx();

  res.json({ ok: true });
});

export default router;