import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Copy, X } from '../common/Icons.jsx';
import { PAKISTAN_CITIES } from '../../data/constants.js';
import { sanitizeText, validatePhone } from '../../utils/security.js';
import { copyTextSafely } from '../../utils/clipboard.js';

export default function CheckoutModal({
  summary,
  settings,
  onClose,
  onPlaceOrder,
  showToast,
}) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const handlePlace = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (summary.verifiedItems.length === 0) {
      setError('Your bag is empty. Please add an item before placing an order.');
      return;
    }
    if (!sanitizeText(customerName, 80)) {
      setError('Please enter your full name.');
      return;
    }
    if (!validatePhone(phone)) {
      setError('Please enter a valid 10–15 digit phone number.');
      return;
    }
    if (!sanitizeText(address, 220)) {
      setError('Please enter your delivery address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({ customerName, phone, city, address, notes });
      setPlacedOrder(order);
    } catch (err) {
      setError(err.message || 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatOrderText = (order) =>
    [
      `Assalam-o-Alaikum ${settings.storeName}!`,
      `Order ID: ${order.id}`,
      `Customer: ${order.customerName} (${order.phone})`,
      `City: ${order.city}`,
      `Address: ${order.address}`,
      '--- Items ---',
      ...order.items.map(
        (i) =>
          `${i.sku} - ${i.name} (${i.color}, ${i.width}) x${i.qty} ${i.unit} = ${settings.currency} ${i.lineTotal}`
      ),
      `Verified Total: ${settings.currency} ${order.total} (COD)`,
      ...(order.notes ? [`Notes: ${order.notes}`] : []),
    ].join('\n');

  const buildWhatsAppUrl = (order) => {
    const digits = String(settings.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encodeURIComponent(formatOrderText(order))}`;
  };

  const handleCopySummary = async (order) => {
    const ok = await copyTextSafely(formatOrderText(order));
    if (ok) showToast('Order summary copied safely');
    else showToast('Select text manually to copy', 'warn');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A2E]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-marble-soft border border-[#9B8663]/45 rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-fade-up max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {placedOrder ? (
          <div className="text-center space-y-4 py-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-porcelain text-royal flex items-center justify-center border border-[#9B8663]/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="font-marble text-3xl font-bold text-cobalt">Order Confirmed</h2>
            <p className="text-sm text-slate-ink">
              Order <span className="font-mono font-bold text-cobalt">{placedOrder.id}</span> is
              recorded for Cash on Delivery. Total:{' '}
              <span className="font-bold text-cobalt">
                {settings.currency} {placedOrder.total.toLocaleString()}
              </span>
            </p>
            <div className="bg-white border border-porcelain rounded-xl p-3 text-left font-mono text-[11px] text-slate-ink whitespace-pre-wrap">
              {formatOrderText(placedOrder)}
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <a
                href={buildWhatsAppUrl(placedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#C9B693]" /> Send Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => handleCopySummary(placedOrder)}
                className="w-full py-2.5 rounded-xl bg-porcelain border border-porcelain text-xs font-semibold text-cobalt flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Order Receipt
              </button>
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-white border border-porcelain text-xs font-semibold text-slate-ink"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePlace} className="space-y-4">
            <div className="flex items-start justify-between">
              <h2 className="font-marble text-3xl font-bold text-cobalt">Checkout (COD)</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="p-1.5 rounded-full hover:bg-porcelain"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            {summary.verifiedItems.length === 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                Your bag is currently empty or items went out of stock.
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-cobalt mb-1">Full Name</label>
                <input
                  maxLength={80}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-porcelain rounded-xl focus:outline-none focus:border-[#1E3A63]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-cobalt mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03001234567"
                  className="w-full px-3 py-2 text-sm bg-white border border-porcelain rounded-xl focus:outline-none focus:border-[#1E3A63]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-cobalt mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-porcelain rounded-xl"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-cobalt mb-1">
                Delivery Address
              </label>
              <textarea
                maxLength={220}
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-porcelain rounded-xl focus:outline-none focus:border-[#1E3A63]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cobalt mb-1">
                Tailoring / Cutting Notes (Optional)
              </label>
              <input
                maxLength={240}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Continuous single piece preferred"
                className="w-full px-3 py-2 text-sm bg-white border border-porcelain rounded-xl"
              />
            </div>

            <div className="bg-porcelain rounded-xl p-3 text-xs flex justify-between font-bold text-cobalt border border-porcelain">
              <span>Authoritative Recalculated Total (COD)</span>
              <span>
                {settings.currency} {summary.total.toLocaleString()}
              </span>
            </div>

            <button
              type="submit"
              disabled={summary.verifiedItems.length === 0 || submitting}
              className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition shadow-md disabled:opacity-40"
            >
              {submitting
                ? 'Placing Order...'
                : `Place Order · ${settings.currency} ${summary.total.toLocaleString()}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}