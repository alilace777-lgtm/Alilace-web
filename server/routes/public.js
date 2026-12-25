import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from '../db.js';
import { calculateOrderTotals } from '../pricing.js';
import { createOrderSchema } from '../schemas.js';
import { attachCustomerIfPresent } from '../middleware/auth.js';

const router = Router();

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const row of rows) {
    try {
      map[row.key] = JSON.parse(row.value);
    } catch {
      map[row.key] = row.value;
    }
  }
  return map;
}

function mapProduct(row) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    description: row.description,
    pricePerYard: row.price_per_yard,
    stockYards: row.stock_yards,
    unit: row.unit,
    color: row.color,
    swatchKey: row.swatch_key,
    imageUrl: row.image_url,
    isFeatured: Boolean(row.is_featured),
    isNewArrival: Boolean(row.is_new_arrival),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizePhone(phone = '') {
  return String(phone).replace(/\D/g, '').slice(-10);
}

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'ali-lace-api', timestamp: new Date().toISOString() });
});

router.get('/settings', (_req, res) => {
  res.json({ settings: getSettingsMap() });
});

router.get('/products', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY is_featured DESC, created_at DESC')
    .all();
  res.json({ products: rows.map(mapProduct) });
});

router.post('/orders/track', (req, res) => {
  const orderNumber = String(req.body?.orderNumber || '').trim().toUpperCase();
  const phone = normalizePhone(req.body?.phone || '');

  if (!orderNumber || phone.length < 7) {
    return res.status(400).json({
      error: 'Please enter both your Order Number (e.g. AL-8405) and phone number.',
    });
  }

  const order = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = ? LIMIT 1')
    .get(orderNumber);

  if (!order || normalizePhone(order.customer_phone) !== phone) {
    return res.status(404).json({
      error: 'No matching order found. Please check your Order Number and phone number.',
    });
  }

  const items = db
    .prepare('SELECT id, product_name, sku, unit_price_pkr, yards, line_total_pkr FROM order_items WHERE order_id = ?')
    .all(order.id);

  return res.json({
    order: {
      orderNumber: order.order_number,
      status: order.status,
      customerName: order.customer_name,
      city: order.city,
      address: order.address,
      paymentMethod: order.payment_method,
      subtotalPkr: order.subtotal_pkr,
      shippingPkr: order.shipping_pkr,
      discountPkr: order.discount_pkr,
      totalPkr: order.total_pkr,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      items,
    },
  });
});

router.post('/orders', attachCustomerIfPresent, (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid order data',
      issues: parsed.error.issues,
    });
  }

  const data = parsed.data;
  const settings = getSettingsMap();

  try {
    const createTx = db.transaction(() => {
      const preparedItems = [];

      for (const reqItem of data.items) {
        const product = db
          .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
          .get(reqItem.productId);

        if (!product) {
          throw new Error(`Product not found: ${reqItem.productId}`);
        }
        if (product.stock_yards < reqItem.yards) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        preparedItems.push({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          unitPricePkr: product.price_per_yard,
          yards: reqItem.yards,
        });

        db.prepare(
          "UPDATE products SET stock_yards = stock_yards - ?, updated_at = datetime('now') WHERE id = ?"
        ).run(reqItem.yards, product.id);
      }

      const totals = calculateOrderTotals(preparedItems, settings);
      const orderId = crypto.randomUUID();
      const orderNumber = `AL-${Math.floor(1000 + Math.random() * 9000)}`;

      db.prepare(`
        INSERT INTO orders (
          id, order_number, customer_id, customer_name, customer_email,
          customer_phone, city, address, notes, payment_method, status,
          subtotal_pkr, shipping_pkr, discount_pkr, total_pkr
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)
      `).run(
        orderId,
        orderNumber,
        req.customer ? req.customer.id : null,
        data.customerName,
        data.customerEmail || (req.customer ? req.customer.email : ''),
        data.customerPhone,
        data.city,
        data.address,
        data.notes,
        data.paymentMethod,
        totals.subtotalPkr,
        totals.shippingPkr,
        totals.discountPkr,
        totals.totalPkr
      );

      const insertItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, sku, unit_price_pkr, yards, line_total_pkr
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of totals.items) {
        insertItem.run(
          orderId,
          item.productId,
          item.productName,
          item.sku,
          item.unitPricePkr,
          item.yards,
          item.lineTotalPkr
        );
      }

      return {
        id: orderId,
        orderNumber,
        status: 'pending',
        paymentMethod: data.paymentMethod,
        ...totals,
      };
    });

    const order = createTx();
    return res.status(201).json({ order });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Could not place order' });
  }
});

export default router;