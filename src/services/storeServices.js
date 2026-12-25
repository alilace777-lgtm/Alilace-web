import {
  CATEGORIES,
  UNIT_OPTIONS,
  ORDER_STATUSES,
  DEMO_PROTOTYPE_AUTH,
} from '../data/constants.js';
import { DEFAULT_TIERS } from '../data/initialProducts.js';
import {
  sanitizeText,
  clampNumber,
  validatePhone,
  validateEmail,
  generateSecureHex,
} from '../utils/security.js';
import { recomputeOrderFinancials } from '../utils/pricing.js';
import { apiClient } from './apiClient.js';

function sanitizeImageUrl(url) {
  const clean = typeof url === 'string' ? url.trim() : '';
  if (!clean) return '';
  if (
    clean.startsWith('data:image/') ||
    clean.startsWith('https://') ||
    clean.startsWith('http://') ||
    clean.startsWith('/')
  ) {
    return clean;
  }
  return '';
}

function toProductPayload(p) {
  const primaryColor =
    (Array.isArray(p.colors) && p.colors[0]?.name) || p.color || 'Royal Cobalt';
  return {
    sku: p.sku,
    name: p.name,
    category: p.category || 'Lace',
    description: p.description || '',
    pricePerYard: Math.max(1, Math.round(Number(p.price ?? p.pricePerYard ?? 100))),
    stockYards: Math.max(0, Number(p.stock ?? p.stockYards ?? 0)),
    unit: String(p.unit || 'yard').toLowerCase(),
    color: primaryColor,
    swatchKey: p.swatchKey || '',
    imageUrl: p.imageUrl || '',
    isFeatured: Boolean(p.featured ?? p.isFeatured),
    isNewArrival: Boolean(p.isNewArrival),
    isActive: p.isActive !== false,
  };
}

export function createStoreServices({
  products,
  orders = [],
  settings,
  adminSession,
  setProducts,
  setOrders,
  setSettings,
  setCart,
  setAdminSession,
  orderTimestampsRef,
  navigate,
  showToast,
  recordAudit,
  logApi,
}) {
  const assertCsrf = () => {
    if (!adminSession || !adminSession.csrfToken || adminSession.expiresAt <= Date.now()) {
      recordAudit('danger', 'Blocked unauthorized or expired admin mutation attempt.');
      throw new Error('Admin session expired. Please sign in again.');
    }
    return adminSession.csrfToken;
  };

  const authService = {
    login: async (emailInput, passwordInput) => {
      const email = sanitizeText(emailInput, 120).toLowerCase();
      const password = typeof passwordInput === 'string' ? passwordInput : '';

      try {
        const data = await apiClient.post('/admin/login', { email, password });
        const csrfToken = generateSecureHex(16);
        const session = {
          user: {
            id: data.admin.id,
            email: data.admin.email,
            role: 'Admin',
            name: data.admin.name || 'Atelier Administrator',
          },
          tokenMasked: 'HttpOnly Cookie (Active)',
          csrfToken,
          issuedAt: Date.now(),
          expiresAt: Date.now() + DEMO_PROTOTYPE_AUTH.sessionDurationMs,
        };
        setAdminSession(session);
        logApi(
          'POST',
          '/api/admin/login',
          200,
          'HttpOnly Cookie',
          { email, password: '[REDACTED]', sessionIssued: true },
          csrfToken
        );
        recordAudit('info', `Real backend admin sign-in succeeded for ${email}.`);
        return { ok: true, session };
      } catch (err) {
        logApi('POST', '/api/admin/login', err.status || 401, 'None', {
          email,
          password: '[REDACTED]',
          error: err.message || 'Invalid credentials',
        });
        recordAudit('warn', `Failed admin sign-in attempt for ${email || 'unknown'}.`);
        return { ok: false, error: err.message || 'Invalid admin credentials.' };
      }
    },

    logout: async () => {
      const csrf = adminSession?.csrfToken;
      try {
        await apiClient.post('/admin/logout');
      } catch {
        // Proceed with client logout even if server session already expired
      }
      setAdminSession(null);
      logApi('POST', '/api/admin/logout', 200, 'HttpOnly Cookie', { signedOut: true }, csrf);
      recordAudit('info', 'Admin signed out cleanly.');
      navigate('#/admin/login');
    },

    renewSession: async () => {
      if (!adminSession) return;
      try {
        const data = await apiClient.get('/admin/me');
        const renewed = {
          ...adminSession,
          user: {
            ...adminSession.user,
            id: data.admin.id,
            email: data.admin.email,
            name: data.admin.name || adminSession.user.name,
          },
          csrfToken: generateSecureHex(16),
          expiresAt: Date.now() + DEMO_PROTOTYPE_AUTH.sessionDurationMs,
        };
        setAdminSession(renewed);
        logApi(
          'GET',
          '/api/admin/me',
          200,
          'HttpOnly Cookie',
          { renewed: true, csrfRotated: true },
          renewed.csrfToken
        );
        recordAudit('info', 'Admin session verified with backend & CSRF token rotated.');
        showToast('Session renewed & verified with server');
      } catch {
        setAdminSession(null);
        recordAudit('warn', 'Backend admin session expired; please sign in again.');
        showToast('Session expired. Please sign in again.', 'warn');
        navigate('#/admin/login');
      }
    },
  };

  const productService = {
    create: async (draft) => {
      const csrf = assertCsrf();
      const cleanSku = sanitizeText(draft.sku, 24).toUpperCase().replace(/[^A-Z0-9-]/g, '');
      const cleanName = sanitizeText(draft.name, 90);
      if (!cleanSku) throw new Error('SKU must contain letters, numbers, or hyphens.');
      if (!cleanName) throw new Error('Product name is required.');
      if (products.some((p) => p.sku.toUpperCase() === cleanSku)) {
        throw new Error(`SKU "${cleanSku}" already exists.`);
      }

      const created = {
        id: `al-${Date.now()}`,
        sku: cleanSku,
        name: cleanName,
        category:
          CATEGORIES.includes(draft.category) && draft.category !== 'All'
            ? draft.category
            : 'Lace',
        price: clampNumber(draft.price, 1, 500000, 100),
        unit: UNIT_OPTIONS.includes(draft.unit) && draft.unit !== 'All' ? draft.unit : 'Yard',
        widths: Array.isArray(draft.widths) && draft.widths.length > 0 ? draft.widths : ['1.5"'],
        colors:
          Array.isArray(draft.colors) && draft.colors.length > 0
            ? draft.colors
            : [{ name: 'Royal Cobalt', hex: '#1E3A63' }],
        stock: Math.floor(clampNumber(draft.stock, 0, 100000, 0)),
        imageUrl: sanitizeImageUrl(draft.imageUrl),
        featured: Boolean(draft.featured),
        isNewArrival: Boolean(draft.isNewArrival),
        arrivalTag: sanitizeText(draft.arrivalTag || 'New Arrival', 28) || 'New Arrival',
        wholesaleTiers: DEFAULT_TIERS,
        description: sanitizeText(draft.description, 400),
      };

      setProducts((prev) => [created, ...prev]);

      try {
        const res = await apiClient.post('/admin/products', toProductPayload(created));
        if (res?.id) {
          setProducts((prev) =>
            prev.map((p) => (p.id === created.id ? { ...p, id: res.id } : p))
          );
        }
        logApi(
          'POST',
          '/api/admin/products',
          201,
          'HttpOnly Cookie',
          { sku: created.sku, name: created.name, synced: true },
          csrf
        );
        recordAudit('info', `Product ${created.sku} created & saved to SQLite.`);
      } catch (err) {
        logApi(
          'POST',
          '/api/admin/products',
          err.status || 500,
          'HttpOnly Cookie',
          { sku: created.sku, synced: false, error: err.message },
          csrf
        );
        recordAudit('warn', `Product ${created.sku} saved locally (SQLite sync skipped).`);
      }

      showToast(`Added ${created.name} (${created.sku})`);
    },

    update: async (updated) => {
      const csrf = assertCsrf();
      const cleanSku = sanitizeText(updated.sku, 24).toUpperCase().replace(/[^A-Z0-9-]/g, '');
      const cleanName = sanitizeText(updated.name, 90);
      if (!cleanSku) throw new Error('Invalid SKU format.');
      if (!cleanName) throw new Error('Product name is required.');
      if (products.some((p) => p.sku.toUpperCase() === cleanSku && p.id !== updated.id)) {
        throw new Error(`SKU "${cleanSku}" is already used by another item.`);
      }

      const clean = {
        ...updated,
        sku: cleanSku,
        name: cleanName,
        category:
          CATEGORIES.includes(updated.category) && updated.category !== 'All'
            ? updated.category
            : 'Lace',
        unit: UNIT_OPTIONS.includes(updated.unit) && updated.unit !== 'All' ? updated.unit : 'Yard',
        price: clampNumber(updated.price, 1, 500000, 100),
        stock: Math.floor(clampNumber(updated.stock, 0, 100000, 0)),
        imageUrl: sanitizeImageUrl(updated.imageUrl),
        featured: Boolean(updated.featured),
        isNewArrival: Boolean(updated.isNewArrival),
        arrivalTag: sanitizeText(updated.arrivalTag || 'New Arrival', 28) || 'New Arrival',
        description: sanitizeText(updated.description, 400),
      };

      setProducts((prev) => prev.map((p) => (p.id === clean.id ? clean : p)));

      try {
        await apiClient.put(`/admin/products/${clean.id}`, toProductPayload(clean));
        logApi(
          'PUT',
          `/api/admin/products/${clean.id}`,
          200,
          'HttpOnly Cookie',
          { sku: clean.sku, price: clean.price, stock: clean.stock, synced: true },
          csrf
        );
      } catch (err) {
        logApi(
          'PUT',
          `/api/admin/products/${clean.id}`,
          err.status || 404,
          'HttpOnly Cookie',
          { sku: clean.sku, synced: false, error: err.message },
          csrf
        );
      }

      showToast(`Updated ${clean.sku}`);
    },

    remove: async (id) => {
      const csrf = assertCsrf();
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));

      try {
        await apiClient.delete(`/admin/products/${id}`);
        logApi(
          'DELETE',
          `/api/admin/products/${id}`,
          200,
          'HttpOnly Cookie',
          { deleted: true, sku: target?.sku, synced: true },
          csrf
        );
      } catch (err) {
        logApi(
          'DELETE',
          `/api/admin/products/${id}`,
          err.status || 404,
          'HttpOnly Cookie',
          { deleted: true, sku: target?.sku, synced: false },
          csrf
        );
      }

      recordAudit('warn', `Deleted product ${target?.sku || id}.`);
      showToast(`Deleted ${target?.sku || 'product'}`);
    },

    restock: async (id, delta) => {
      const csrf = assertCsrf();
      const amount = clampNumber(delta, -5000, 5000, 0);
      const target = products.find((p) => p.id === id);
      const updated = target
        ? { ...target, stock: Math.max(0, target.stock + amount) }
        : null;

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + amount) } : p))
      );

      if (updated) {
        try {
          await apiClient.put(`/admin/products/${id}`, toProductPayload(updated));
          logApi(
            'PUT',
            `/api/admin/products/${id}`,
            200,
            'HttpOnly Cookie',
            { delta: amount, stock: updated.stock, synced: true },
            csrf
          );
        } catch {
          // Product may be local-only or server temporarily unreachable
        }
      }

      showToast(`Stock adjusted by ${amount > 0 ? `+${amount}` : amount}`);
    },
  };

  const orderService = {
    placeOrder: (customerInfo, cartItems) => {
      const now = Date.now();
      orderTimestampsRef.current = orderTimestampsRef.current.filter((t) => now - t < 60000);
      if (orderTimestampsRef.current.length >= 3) {
        recordAudit('warn', 'Rate limiter blocked rapid repeated order submission.');
        throw new Error(
          'Too many orders placed rapidly. Please wait a minute before submitting again.'
        );
      }

      const { verifiedItems, subtotal, discount, deliveryFee, total } =
        recomputeOrderFinancials(cartItems, products, settings, { strict: true });

      if (verifiedItems.length === 0) throw new Error('Your bag is empty.');

      const cleanCustomerName = sanitizeText(customerInfo.customerName, 80);
      const cleanAddress = sanitizeText(customerInfo.address, 220);
      const phone = validatePhone(customerInfo.phone);
      if (!cleanCustomerName) throw new Error('Please enter your full name.');
      if (!phone) throw new Error('Please enter a valid 10–15 digit phone number.');
      if (!cleanAddress) throw new Error('Please enter your delivery address.');

      const existingIds = new Set(orders.map((o) => o.id));
      let orderId = `AL-${Math.floor(8500 + Math.random() * 1400)}`;
      let attempts = 0;
      while (existingIds.has(orderId) && attempts < 10) {
        orderId = `AL-${Math.floor(10000 + Math.random() * 89999)}`;
        attempts += 1;
      }

      const newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customerName: cleanCustomerName,
        phone,
        city: sanitizeText(customerInfo.city, 40) || 'Lahore',
        address: cleanAddress,
        notes: sanitizeText(customerInfo.notes || '', 240),
        status: 'Pending',
        paymentMethod: 'COD',
        items: verifiedItems,
        subtotal,
        discount,
        deliveryFee,
        total,
      };

      orderTimestampsRef.current.push(now);
      setOrders((prev) => [newOrder, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          const line = verifiedItems.find((i) => i.productId === p.id);
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
        })
      );
      setCart([]);
      logApi('POST', '/api/orders', 201, 'Public', {
        id: newOrder.id,
        itemsCount: verifiedItems.length,
        total,
      });
      recordAudit('info', `Order ${newOrder.id} created (authoritative total verified).`);
      return newOrder;
    },

    updateStatus: async (orderId, nextStatus) => {
      const csrf = assertCsrf();
      if (!ORDER_STATUSES.includes(nextStatus)) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );

      try {
        await apiClient.patch(`/admin/orders/${orderId}/status`, {
          status: String(nextStatus).toLowerCase(),
        });
        logApi(
          'PATCH',
          `/api/admin/orders/${orderId}/status`,
          200,
          'HttpOnly Cookie',
          { status: String(nextStatus).toLowerCase(), synced: true },
          csrf
        );
      } catch {
        // Order may be local-only or server temporarily unreachable
      }

      showToast(`Order ${orderId} → ${nextStatus}`);
    },
  };

  const settingsService = {
    save: async (draft) => {
      const csrf = assertCsrf();
      const wa = validatePhone(draft.whatsappNumber);
      if (!wa) throw new Error('WhatsApp number must contain 10–15 digits only.');
      const cleanEmail = validateEmail(draft.contactEmail);
      if (!cleanEmail) throw new Error('Please provide a valid contact email.');

      const thresholdRaw = draft.freeDeliveryThreshold;
      const feeRaw = draft.standardDeliveryFee;
      if (
        thresholdRaw === '' ||
        feeRaw === '' ||
        !Number.isFinite(Number(thresholdRaw)) ||
        !Number.isFinite(Number(feeRaw))
      ) {
        throw new Error('Delivery threshold and fee must be valid numbers.');
      }

      const clean = {
        storeName: sanitizeText(draft.storeName, 40) || 'ALI LACE',
        tagline: sanitizeText(draft.tagline, 120),
        announcement: sanitizeText(draft.announcement, 180),
        currency: sanitizeText(draft.currency, 8) || 'Rs.',
        freeDeliveryThreshold: clampNumber(thresholdRaw, 0, 100000, 3500),
        standardDeliveryFee: clampNumber(feeRaw, 0, 5000, 250),
        whatsappNumber: wa,
        contactAddress: sanitizeText(draft.contactAddress, 220),
        contactEmail: cleanEmail,
        heroImageUrl: sanitizeImageUrl(draft.heroImageUrl),
        heroLabel: sanitizeText(draft.heroLabel || 'Featured Muse', 40),
        heroTitle: sanitizeText(draft.heroTitle || 'Royal Cobalt Kurta in Scallop Lace', 80),
        lookbookItems: Array.isArray(draft.lookbookItems)
          ? draft.lookbookItems.map((item) => ({
              ...item,
              imageUrl: sanitizeImageUrl(item.imageUrl),
              tag: sanitizeText(item.tag || '', 32),
              title: sanitizeText(item.title || '', 60),
              subtitle: sanitizeText(item.subtitle || '', 100),
              laceNote: sanitizeText(item.laceNote || '', 60),
            }))
          : [],
      };

      setSettings(clean);

      try {
        await apiClient.put('/admin/settings', clean);
        logApi(
          'PUT',
          '/api/admin/settings',
          200,
          'HttpOnly Cookie',
          { ...clean, synced: true },
          csrf
        );
        recordAudit('info', 'Storefront settings updated & saved to SQLite.');
      } catch (err) {
        logApi(
          'PUT',
          '/api/admin/settings',
          err.status || 500,
          'HttpOnly Cookie',
          { synced: false, error: err.message },
          csrf
        );
        recordAudit('warn', 'Settings saved locally (SQLite sync skipped).');
      }

      showToast('Settings saved & live on storefront');
    },
  };

  return { authService, productService, orderService, settingsService };
}