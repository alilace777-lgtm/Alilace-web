import { clampNumber, sanitizeText } from './security.js';

export const getTierDiscountPct = (product, qty) => {
  if (!product || !Array.isArray(product.wholesaleTiers)) return 0;
  const sorted = [...product.wholesaleTiers].sort((a, b) => b.minQty - a.minQty);
  const match = sorted.find((t) => qty >= t.minQty);
  return match ? clampNumber(match.discountPct, 0, 60, 0) : 0;
};

export const recomputeOrderFinancials = (
  requestedItems,
  authoritativeProducts,
  settings,
  options = {}
) => {
  const { strict = false } = options;
  const verifiedItems = [];
  const remainingStock = new Map();

  for (const p of authoritativeProducts) {
    remainingStock.set(p.id, Math.max(0, Math.floor(Number(p.stock) || 0)));
  }

  let subtotal = 0;
  let discount = 0;

  for (const item of requestedItems) {
    const product = authoritativeProducts.find((p) => p.id === item?.productId);
    if (!product) {
      if (strict) {
        throw new Error(
          `Item ${sanitizeText(item?.sku || item?.productId || 'unknown', 32)} is unavailable.`
        );
      }
      continue;
    }

    const available = remainingStock.get(product.id) ?? 0;
    if (available <= 0) {
      if (strict) {
        throw new Error(
          `${product.name} (${product.sku}) is out of stock or exceeds available inventory.`
        );
      }
      continue;
    }

    const requestedQty = Math.floor(Number(item.qty));
    if (strict && (!Number.isFinite(requestedQty) || requestedQty < 1)) {
      throw new Error(`Invalid quantity requested for ${product.name} (${product.sku}).`);
    }
    if (strict && requestedQty > available) {
      throw new Error(
        `Only ${available} ${product.unit}(s) of ${product.name} (${product.sku}) are available.`
      );
    }

    const qty = clampNumber(Number.isFinite(requestedQty) ? requestedQty : 1, 1, available, 1);
    remainingStock.set(product.id, available - qty);

    const unitPrice = clampNumber(product.price, 1, 1000000, 1);
    const discountPct = getTierDiscountPct(product, qty);
    const rawLine = unitPrice * qty;
    const lineDiscount = Math.round((rawLine * discountPct) / 100);
    const lineTotal = rawLine - lineDiscount;

    subtotal += rawLine;
    discount += lineDiscount;

    verifiedItems.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      color: sanitizeText(item.color || product.colors[0]?.name || 'Default', 40),
      width: sanitizeText(item.width || product.widths[0] || 'Standard', 40),
      unit: product.unit,
      unitPrice,
      discountPct,
      qty,
      lineTotal,
    });
  }

  const afterDiscount = subtotal - discount;
  const deliveryFee =
    afterDiscount === 0 || afterDiscount >= settings.freeDeliveryThreshold
      ? 0
      : clampNumber(settings.standardDeliveryFee, 0, 10000, 250);
  const total = afterDiscount + deliveryFee;

  return { verifiedItems, subtotal, discount, afterDiscount, deliveryFee, total };
};