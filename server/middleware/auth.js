import { db } from '../db.js';
import { hashSessionToken, parseCookies, SESSION_COOKIES } from '../security.js';

function getUserFromSession(req, role) {
  const cookies = parseCookies(req.headers.cookie || '');
  const cookieName = SESSION_COOKIES[role];
  const rawToken = cookies[cookieName];

  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const row = db
    .prepare(`
      SELECT
        s.id AS session_id,
        s.expires_at,
        u.id,
        u.role,
        u.name,
        u.email,
        u.phone,
        u.city,
        u.address
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
        AND s.role = ?
        AND u.role = ?
      LIMIT 1
    `)
    .get(tokenHash, role, role);

  if (!row) return null;

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(row.session_id);
    return null;
  }

  return {
    sessionId: row.session_id,
    id: row.id,
    role: row.role,
    name: row.name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    address: row.address,
  };
}

export function attachCustomerIfPresent(req, _res, next) {
  req.customer = getUserFromSession(req, 'customer');
  next();
}

export function requireCustomer(req, res, next) {
  const customer = getUserFromSession(req, 'customer');
  if (!customer) {
    return res.status(401).json({ error: 'Customer sign-in required' });
  }
  req.customer = customer;
  next();
}

export function requireAdmin(req, res, next) {
  const admin = getUserFromSession(req, 'admin');
  if (!admin) {
    return res.status(401).json({ error: 'Admin sign-in required' });
  }
  req.admin = admin;
  next();
}