import React, { useMemo, useRef, useState } from 'react';
import Header from './Header.jsx';
import HeroSection from './HeroSection.jsx';
import RevolvingArrivalsCarousel from './RevolvingArrivalsCarousel.jsx';
import CatalogSection from './CatalogSection.jsx';
import LookbookSection from './LookbookSection.jsx';
import Footer from './Footer.jsx';
import ProductDetailModal from './ProductDetailModal.jsx';
import CartDrawer from './CartDrawer.jsx';
import CheckoutModal from './CheckoutModal.jsx';
import YardageCalculatorModal from './YardageCalculatorModal.jsx';
import { apiClient } from '../../services/apiClient.js';

export default function StorefrontView({
  products = [],
  settings = {},
  cart = [],
  setCart,
  orderService,
  onOrderCreated,
  showToast,
  customer = null,
  wishlistIds = [],
  onToggleWishlist,
  onOpenAccount,
  onOpenAdminLogin,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedUnit, setSelectedUnit] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);

  const catalogRef = useRef(null);
  const currency = settings.currency || 'PKR';

  const normalizedSettings = useMemo(
    () => ({
      ...settings,
      currency,
      freeDeliveryThreshold: Number(
        settings.freeDeliveryThreshold ?? settings.freeShippingThreshold ?? 5000
      ),
      deliveryFee: Number(settings.deliveryFee ?? settings.shippingFee ?? 250),
    }),
    [settings, currency]
  );

  const newArrivals = useMemo(() => {
    const arrivals = products.filter((p) => p.isNewArrival || p.isFeatured || p.arrivalTag);
    return (arrivals.length > 0 ? arrivals : products).slice(0, 8);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const matchesCat =
        selectedCategory === 'All' || p.category === selectedCategory;

      const matchesUnit =
        selectedUnit === 'All' || (p.unit || '').toLowerCase() === selectedUnit.toLowerCase();

      const matchesColor =
        selectedColor === 'All' ||
        (Array.isArray(p.colors) &&
          p.colors.some((c) =>
            (c.name || '').toLowerCase().includes(selectedColor.toLowerCase())
          )) ||
        (p.color || '').toLowerCase().includes(selectedColor.toLowerCase());

      const matchesQuery =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);

      return matchesCat && matchesUnit && matchesColor && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (a.price ?? a.pricePerYard ?? 0) - (b.price ?? b.pricePerYard ?? 0)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => (b.price ?? b.pricePerYard ?? 0) - (a.price ?? a.pricePerYard ?? 0)
      );
    }
    if (sortBy === 'wholesale') {
      return [...list].sort(
        (a, b) => (b.wholesaleTiers?.length || 0) - (a.wholesaleTiers?.length || 0)
      );
    }
    return list;
  }, [products, searchQuery, selectedCategory, selectedUnit, selectedColor, sortBy]);

  const summary = useMemo(() => {
    let subtotal = 0;
    let discount = 0;

    const verifiedItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;

        const qty = Math.max(0.5, Number(item.qty ?? item.yards ?? 1));
        const unitPrice = Number(product.price ?? product.pricePerYard ?? item.pricePerYard ?? 0);
        const rawLine = unitPrice * qty;

        let discountPct = 0;
        if (Array.isArray(product.wholesaleTiers) && product.wholesaleTiers.length > 0) {
          const matchingTier = [...product.wholesaleTiers]
            .sort((a, b) => Number(b.minQty || b.min || 0) - Number(a.minQty || a.min || 0))
            .find((t) => qty >= Number(t.minQty || t.min || 0));
          if (matchingTier) {
            discountPct = Number(matchingTier.discountPct || matchingTier.pct || 0);
          }
        }

        const lineDiscount = Math.round(rawLine * (discountPct / 100));
        const lineTotal = Math.round(rawLine - lineDiscount);

        subtotal += Math.round(rawLine);
        discount += lineDiscount;

        return {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unit: product.unit || 'yard',
          color:
            item.color ||
            (Array.isArray(product.colors) && product.colors[0]?.name) ||
            'Default',
          width: item.width || product.width || 'Standard',
          qty,
          unitPrice,
          discountPct,
          lineTotal,
        };
      })
      .filter(Boolean);

    const afterDiscount = Math.max(0, subtotal - discount);
    const deliveryFee =
      afterDiscount === 0 || afterDiscount >= normalizedSettings.freeDeliveryThreshold
        ? 0
        : normalizedSettings.deliveryFee;
    const total = afterDiscount + deliveryFee;

    return {
      verifiedItems,
      subtotal,
      discount,
      afterDiscount,
      deliveryFee,
      total,
    };
  }, [cart, products, normalizedSettings]);

  const cartCount = summary.verifiedItems.length;

  const handleQuickAdd = (product, options = {}) => {
    const qty = Math.max(0.5, Number(options.qty ?? options.yards ?? 1) || 1);
    const color =
      options.color ||
      (Array.isArray(product.colors) && product.colors[0]?.name) ||
      product.color ||
      'Default';
    const width = options.width || product.width || 'Standard';

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          (item.color || 'Default') === color &&
          (item.width || 'Standard') === width
      );
      if (idx >= 0) {
        const next = [...prev];
        const nextQty = Number(next[idx].qty || next[idx].yards || 0) + qty;
        next[idx] = { ...next[idx], qty: nextQty, yards: nextQty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          color,
          width,
          pricePerYard: product.price ?? product.pricePerYard ?? 0,
          qty,
          yards: qty,
        },
      ];
    });

    if (showToast) {
      showToast(`Added ${qty} ${product.unit || 'yd'} of ${product.name} to Bag.`);
    }
  };

  const handleUpdateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          const itemKey = `${item.productId}__${item.color || 'Default'}__${item.width || 'Standard'}`;
          if (itemKey !== key) return item;
          const nextQty = Number(item.qty ?? item.yards ?? 1) + delta;
          if (nextQty <= 0) return null;
          return { ...item, qty: nextQty, yards: nextQty };
        })
        .filter(Boolean)
    );
  };

  const handlePlaceOrder = async (formData) => {
    const payload = {
      customerName: formData.customerName,
      customerEmail: customer?.email || '',
      customerPhone: formData.phone,
      city: formData.city,
      address: formData.address,
      notes: formData.notes || '',
      paymentMethod: 'COD',
      items: summary.verifiedItems.map((i) => ({
        productId: i.productId,
        yards: Number(i.qty || 1),
      })),
    };

    try {
      const data = await apiClient.post('/orders', payload);
      const saved = data.order;
      const normalizedOrder = {
        id: saved.orderNumber,
        createdAt: new Date().toISOString(),
        customerName: formData.customerName,
        phone: formData.phone,
        city: formData.city,
        address: formData.address,
        notes: formData.notes || '',
        status: 'Pending',
        paymentMethod: saved.paymentMethod || 'COD',
        items: summary.verifiedItems,
        subtotal: saved.subtotalPkr ?? summary.subtotal,
        discount: saved.discountPkr ?? summary.discount,
        deliveryFee: saved.shippingPkr ?? summary.deliveryFee,
        total: saved.totalPkr ?? summary.total,
      };
      if (typeof onOrderCreated === 'function') {
        onOrderCreated(normalizedOrder);
      }
      setCart([]);
      if (showToast) showToast(`Order ${saved.orderNumber} saved & sent to Admin!`);
      return normalizedOrder;
    } catch {
      const fn = orderService?.placeOrder || orderService?.createOrder;
      if (typeof fn === 'function') {
        return fn(formData, summary.verifiedItems);
      }
      throw new Error('Could not place order. Please try again.');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedUnit('All');
    setSelectedColor('All');
    setSortBy('featured');
  };

  const handleScrollLookbook = () => {
    const el = document.getElementById('lookbook-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScrollCatalog = () => {
    if (catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappDigits = String(normalizedSettings.whatsappNumber || '').replace(/\D/g, '');
  const whatsappChatUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Assalam-o-Alaikum ${normalizedSettings.storeName || 'Ali Lace'}! I have a question about a lace / bulk wholesale order.`
      )}`
    : '';

  return (
    <div className="min-h-screen flex flex-col bg-marble text-cobalt">
      <Header
        settings={normalizedSettings}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cartCount}
        onScrollLookbook={handleScrollLookbook}
        onOpenCalc={() => setIsCalcOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        customer={customer}
        onOpenAccount={onOpenAccount}
      />

      <main className="flex-1">
        <HeroSection
          settings={normalizedSettings}
          products={products}
          onScrollCatalog={handleScrollCatalog}
          onScrollLookbook={handleScrollLookbook}
          onOpenProduct={setSelectedProduct}
        />

        {newArrivals.length > 0 && (
          <RevolvingArrivalsCarousel
            items={newArrivals}
            currency={currency}
            onOpenProduct={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        <CatalogSection
          ref={catalogRef}
          filteredProducts={filteredProducts}
          totalProductsCount={products.length}
          currency={currency}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedUnit={selectedUnit}
          setSelectedUnit={setSelectedUnit}
          selectedColor={selectedColor}
          setSelectedColor={setSelectedColor}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onResetFilters={handleResetFilters}
          onOpenProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
        />

        <div id="lookbook-section">
          <LookbookSection
            products={products}
            settings={normalizedSettings}
            onOpenProduct={setSelectedProduct}
          />
        </div>
      </main>

      <Footer
        settings={normalizedSettings}
        onOpenAdminLogin={onOpenAdminLogin}
      />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          currency={currency}
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={(optsOrYards) => {
            handleQuickAdd(
              selectedProduct,
              typeof optsOrYards === 'number' ? { qty: optsOrYards } : optsOrYards
            );
            setSelectedProduct(null);
          }}
          onOpenCalc={() => {
            setSelectedProduct(null);
            setIsCalcOpen(true);
          }}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          summary={summary}
          products={products}
          settings={normalizedSettings}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutModal
          summary={summary}
          settings={normalizedSettings}
          onClose={() => setIsCheckoutOpen(false)}
          onPlaceOrder={handlePlaceOrder}
          showToast={showToast}
        />
      )}

      {isCalcOpen && (
        <YardageCalculatorModal
          products={products}
          currency={currency}
          onAddToCart={(product, qty) => {
            handleQuickAdd(product, { qty });
            setIsCalcOpen(false);
          }}
          onClose={() => setIsCalcOpen(false)}
        />
      )}

      {whatsappChatUrl && (
        <a
          href={whatsappChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1E3A63] hover:bg-[#132540] text-white text-xs font-semibold shadow-xl border border-[#C9B693]/60 transition"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          WhatsApp Atelier
        </a>
      )}
    </div>
  );
}