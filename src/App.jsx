import React, { useState, useEffect, useCallback, useRef } from 'react';
import { STORAGE_KEYS } from './data/constants.js';
import { INITIAL_PRODUCTS } from './data/initialProducts.js';
import { INITIAL_ORDERS } from './data/initialOrders.js';
import { INITIAL_SETTINGS } from './data/initialSettings.js';
import {
  safeStorageGet,
  safeStorageSet,
  generateSecureHex,
  sanitizeText,
  isValidCartArray,
} from './utils/security.js';
import { createStoreServices } from './services/storeServices.js';
import { apiClient } from './services/apiClient.js';
import Toast from './components/common/Toast.jsx';
import StorefrontView from './components/storefront/StorefrontView.jsx';
import TrackOrderPage from './components/storefront/TrackOrderPage.jsx';
import PolicyPage from './components/storefront/PolicyPage.jsx';
import CustomerLoginPage from './components/customer/CustomerLoginPage.jsx';
import CustomerSignupPage from './components/customer/CustomerSignupPage.jsx';
import CustomerAccountPage from './components/customer/CustomerAccountPage.jsx';
import AdminLoginPage from './components/admin/AdminLoginPage.jsx';
import AdminDashboard from './components/admin/AdminDashboard.jsx';

export default function App() {
  const parseRoute = () => {
    const h = window.location.hash || '#/';
    if (h.startsWith('#/admin/login')) return '#/admin/login';
    if (h.startsWith('#/admin')) return '#/admin';
    if (h.startsWith('#/login')) return '#/login';
    if (h.startsWith('#/signup')) return '#/signup';
    if (h.startsWith('#/account')) return '#/account';
    if (h.startsWith('#/track')) return '#/track';
    if (h.startsWith('#/shipping')) return '#/shipping';
    if (h.startsWith('#/returns')) return '#/returns';
    if (h.startsWith('#/faq')) return '#/faq';
    return '#/';
  };

  const [route, setRoute] = useState(parseRoute);

  const navigate = useCallback((to) => {
    try {
      window.location.hash = to;
    } catch {
      // Safe fallback inside restricted preview iframes
    }
    setRoute(to);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const [products, setProducts] = useState(() =>
    safeStorageGet(STORAGE_KEYS.products, INITIAL_PRODUCTS, Array.isArray)
  );
  const [orders, setOrders] = useState(() =>
    safeStorageGet(STORAGE_KEYS.orders, INITIAL_ORDERS, Array.isArray)
  );
  const [settings, setSettings] = useState(() =>
    safeStorageGet(STORAGE_KEYS.settings, INITIAL_SETTINGS, (s) => s && typeof s === 'object')
  );
  const [cart, setCart] = useState(() =>
    safeStorageGet(STORAGE_KEYS.cart, [], isValidCartArray)
  );

  // Customer session & wishlist state (isolated from Admin Vault)
  const [customer, setCustomer] = useState(null);
  const [customerChecked, setCustomerChecked] = useState(false);
  const [wishlistIds, setWishlistIds] = useState(() =>
    safeStorageGet('ali_lace_wishlist', [], Array.isArray)
  );

  useEffect(() => {
    safeStorageSet('ali_lace_wishlist', wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/customer/me')
      .then((data) => {
        if (!active) return;
        setCustomer(data.customer || null);
        if (Array.isArray(data.wishlistIds)) {
          setWishlistIds(data.wishlistIds);
        }
      })
      .catch(() => {
        if (!active) return;
        setCustomer(null);
      })
      .finally(() => {
        if (active) setCustomerChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleWishlist = useCallback(
    async (productId) => {
      const exists = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (customer) {
        try {
          const data = exists
            ? await apiClient.delete(`/customer/wishlist/${productId}`)
            : await apiClient.post(`/customer/wishlist/${productId}`);
          if (Array.isArray(data.wishlistIds)) {
            setWishlistIds(data.wishlistIds);
          }
        } catch {
          // Keep optimistic UI state on network hiccup
        }
      }
    },
    [customer, wishlistIds]
  );

  const [adminSession, setAdminSession] = useState(() => {
    const sess = safeStorageGet(STORAGE_KEYS.session, null);
    if (
      sess &&
      typeof sess.expiresAt === 'number' &&
      sess.expiresAt > Date.now() &&
      typeof sess.csrfToken === 'string'
    ) {
      return sess;
    }
    return null;
  });
  const [auditEvents, setAuditEvents] = useState(() =>
    safeStorageGet(
      STORAGE_KEYS.audit,
      [
        {
          id: 'aud-init',
          time: '00:00:01',
          severity: 'info',
          event: 'Schema validator & prototype-pollution guard initialized.',
        },
      ],
      Array.isArray
    )
  );

  const orderTimestampsRef = useRef([]);

  const [apiLogs, setApiLogs] = useState(() => [
    {
      id: 'init-1',
      time: '00:00:01',
      method: 'GET',
      endpoint: '/api/products',
      status: 200,
      auth: 'Public',
      csrf: '—',
      payload: { count: INITIAL_PRODUCTS.length, theme: 'sang-e-mar-mar' },
    },
    {
      id: 'init-2',
      time: '00:00:01',
      method: 'GET',
      endpoint: '/api/settings',
      status: 200,
      auth: 'Public',
      csrf: '—',
      payload: { storeName: INITIAL_SETTINGS.storeName },
    },
  ]);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const recordAudit = useCallback((severity, event) => {
    const entry = {
      id: `aud-${Date.now()}-${generateSecureHex(3)}`,
      time: new Date().toLocaleTimeString('en-PK', { hour12: false }),
      severity,
      event: sanitizeText(event, 180),
    };
    setAuditEvents((prev) => [entry, ...prev].slice(0, 40));
  }, []);

  const logApi = useCallback(
    (method, endpoint, status, auth, payload, csrfToken = null) => {
      const entry = {
        id: `log-${Date.now()}-${generateSecureHex(3)}`,
        time: new Date().toLocaleTimeString('en-PK', { hour12: false }),
        method,
        endpoint,
        status,
        auth,
        csrf: csrfToken ? `${csrfToken.slice(0, 6)}...` : '—',
        payload,
      };
      setApiLogs((prev) => [entry, ...prev].slice(0, 60));
    },
    []
  );

  const handleOrderCreated = useCallback(
    (newOrder) => {
      if (!newOrder || !newOrder.id) return;
      setOrders((prev) => {
        if (prev.some((o) => o.id === newOrder.id)) return prev;
        return [newOrder, ...prev];
      });
      setProducts((prev) =>
        prev.map((p) => {
          const line = (newOrder.items || []).find((i) => i.productId === p.id);
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
        })
      );
      logApi('POST', '/api/orders', 201, 'Public', {
        id: newOrder.id,
        itemsCount: (newOrder.items || []).length,
        total: newOrder.total,
      });
      recordAudit('info', `Order ${newOrder.id} persisted to SQLite & synced to Admin.`);
    },
    [logApi, recordAudit]
  );

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    setCart((prev) => {
      const validIds = new Set(products.map((p) => p.id));
      const next = prev.filter((item) => validIds.has(item.productId));
      return next.length === prev.length ? prev : next;
    });
  }, [products]);

  useEffect(() => {
    safeStorageSet(STORAGE_KEYS.audit, auditEvents);
  }, [auditEvents]);

  useEffect(() => {
    if (adminSession) {
      safeStorageSet(STORAGE_KEYS.session, adminSession);
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.session);
      } catch {
        // Ignore private-browsing storage restrictions
      }
    }
  }, [adminSession]);

  useEffect(() => {
    if (route === '#/admin' && (!adminSession || adminSession.expiresAt <= Date.now())) {
      if (adminSession) {
        setAdminSession(null);
        recordAudit('warn', 'Admin session expired; redirected to #/admin/login.');
      }
      navigate('#/admin/login');
    }
  }, [route, adminSession, navigate, recordAudit]);

  useEffect(() => {
    if (route === '#/account' && customerChecked && !customer) {
      navigate('#/login');
    }
  }, [route, customerChecked, customer, navigate]);

  const { authService, productService, orderService, settingsService } =
    createStoreServices({
      products,
      orders,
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
    });

  return (
    <div className="min-h-screen bg-marble text-cobalt font-sans-ui flex flex-col">
      <Toast toast={toast} />

      {route === '#/track' && (
        <TrackOrderPage localOrders={orders} onNavigate={navigate} />
      )}

      {route === '#/shipping' && <PolicyPage type="shipping" onNavigate={navigate} />}
      {route === '#/returns' && <PolicyPage type="returns" onNavigate={navigate} />}
      {route === '#/faq' && <PolicyPage type="faq" onNavigate={navigate} />}

      {route === '#/login' && (
        <CustomerLoginPage
          guestWishlistIds={wishlistIds}
          onNavigate={navigate}
          onLoginSuccess={(cust, mergedWishlist) => {
            setCustomer(cust);
            setWishlistIds(mergedWishlist);
            showToast(`Welcome back, ${cust.name}!`);
          }}
        />
      )}

      {route === '#/signup' && (
        <CustomerSignupPage
          guestWishlistIds={wishlistIds}
          onNavigate={navigate}
          onSignupSuccess={(cust, mergedWishlist) => {
            setCustomer(cust);
            setWishlistIds(mergedWishlist);
            showToast(`Account created! Welcome, ${cust.name}.`);
          }}
        />
      )}

      {route === '#/account' && customer && (
        <CustomerAccountPage
          customer={customer}
          products={products}
          wishlistIds={wishlistIds}
          onUpdateCustomer={setCustomer}
          onToggleWishlist={handleToggleWishlist}
          onLogout={() => {
            setCustomer(null);
            showToast('Signed out successfully.');
          }}
          onNavigate={navigate}
        />
      )}

      {route === '#/admin/login' && (
        <AdminLoginPage
          settings={settings}
          onLogin={authService.login}
          onSuccess={() => navigate('#/admin')}
          onBack={() => navigate('#/')}
        />
      )}

      {route === '#/admin' && adminSession && (
        <AdminDashboard
          session={adminSession}
          products={products}
          orders={orders}
          settings={settings}
          apiLogs={apiLogs}
          auditEvents={auditEvents}
          productService={productService}
          orderService={orderService}
          settingsService={settingsService}
          onSignOut={authService.logout}
          onRenewSession={authService.renewSession}
          onViewStorefront={() => navigate('#/')}
          showToast={showToast}
        />
      )}

      {route === '#/' && (
        <StorefrontView
          products={products}
          settings={settings}
          cart={cart}
          setCart={setCart}
          orderService={orderService}
          onOrderCreated={handleOrderCreated}
          showToast={showToast}
          customer={customer}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onOpenAccount={() => navigate(customer ? '#/account' : '#/login')}
          onOpenAdminLogin={() => navigate('#/admin/login')}
        />
      )}
    </div>
  );
}