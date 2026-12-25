import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import {
  generateSessionToken,
  getCookieOptions,
  hashPassword,
  hashSessionToken,
  SESSION_COOKIES,
  verifyPassword,
} from '../security.js';
import { customerSignupSchema, loginSchema, updateProfileSchema } from '../schemas.js';
import { requireCustomer } from '../middleware/auth.js';

const router = Router();
const SESSION_DAYS = 7;

function createSession(res, userId) {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, token_hash, user_id, role, expires_at)
    VALUES (?, ?, ?, 'customer', ?)
  `).run(crypto.randomUUID(), tokenHash, userId, expiresAt);

  res.cookie(SESSION_COOKIES.customer, rawToken, getCookieOptions(SESSION_DAYS * 24 * 60 * 60 * 1000));
}

function mergeWishlist(userId, productIds = []) {
  if (!Array.isArray(productIds) || productIds.length === 0) return;
  const insert = db.prepare(`
    INSERT OR IGNORE INTO wishlists (user_id, product_id)
    SELECT ?, id FROM products WHERE id = ?
  `);
  for (const id of productIds) {
    insert.run(userId, String(id));
  }
}

function getWishlistIds(userId) {
  return db
    .prepare('SELECT product_id FROM wishlists WHERE user_id = ?')
    .all(userId)
    .map((r) => r.product_id);
}

router.post('/signup', async (req, res) => {
  const parsed = customerSignupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid signup data' });
  }

  const { name, email, password, phone, city, address, wishlistIds } = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const userId = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  db.prepare(`
    INSERT INTO users (id, role, name, email, phone, city, address, password_hash)
    VALUES (?, 'customer', ?, ?, ?, ?, ?, ?)
  `).run(userId, name, email, phone, city, address, passwordHash);

  mergeWishlist(userId, wishlistIds);
  createSession(res, userId);

  return res.status(201).json({
    customer: { id: userId, role: 'customer', name, email, phone, city, address },
    wishlistIds: getWishlistIds(userId),
  });
});

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials' });
  }

  const { email, password, wishlistIds } = parsed.data;
  const user = db
    .prepare('SELECT * FROM users WHERE email = ? AND role = ? LIMIT 1')
    .get(email, 'customer');

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  mergeWishlist(user.id, wishlistIds);
  createSession(res, user.id);

  return res.json({
    customer: {
      id: user.id,
      role: 'customer',
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      address: user.address,
    },
    wishlistIds: getWishlistIds(user.id),
  });
});

router.post('/logout', requireCustomer, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.customer.sessionId);
  res.clearCookie(SESSION_COOKIES.customer, { path: '/' });
  res.json({ ok: true });
});

router.get('/me', requireCustomer, (req, res) => {
  const { sessionId: _ignored, ...customer } = req.customer;
  res.json({ customer, wishlistIds: getWishlistIds(req.customer.id) });
});

router.put('/profile', requireCustomer, (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data' });
  }

  const { name, phone, city, address } = parsed.data;
  db.prepare(`
    UPDATE users
    SET name = ?, phone = ?, city = ?, address = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(name, phone, city, address, req.customer.id);

  res.json({
    customer: { ...req.customer, sessionId: undefined, name, phone, city, address },
  });
});

router.get('/orders', requireCustomer, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC')
    .all(req.customer.id);

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((order) => ({
    ...order,
    items: itemsStmt.all(order.id),
  }));

  res.json({ orders: enriched });
});

router.post('/wishlist/:productId', requireCustomer, (req, res) => {
  const { productId } = req.params;
  db.prepare(`
    INSERT OR IGNORE INTO wishlists (user_id, product_id)
    SELECT ?, id FROM products WHERE id = ?
  `).run(req.customer.id, productId);
  res.json({ wishlistIds: getWishlistIds(req.customer.id) });
});

router.delete('/wishlist/:productId', requireCustomer, (req, res) => {
  db.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?').run(
    req.customer.id,
    req.params.productId
  );
  res.json({ wishlistIds: getWishlistIds(req.customer.id) });
});

export default router;