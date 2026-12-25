import React, { useState } from 'react';
import { apiClient } from '../../services/apiClient.js';

const STEPS = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];

const STEP_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function normalizePhone(phone = '') {
  return String(phone).replace(/\D/g, '').slice(-10);
}

export default function TrackOrderPage({ localOrders = [], onNavigate }) {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);

    const targetNum = orderNumber.trim().toUpperCase();
    const targetPhone = normalizePhone(phone);

    // 1. Check live local orders first so Admin status updates show immediately
    const localMatch = (localOrders || []).find(
      (o) =>
        String(o.id || o.orderNumber || '').toUpperCase() === targetNum &&
        normalizePhone(o.phone || o.customerPhone || '') === targetPhone
    );

    if (localMatch) {
      setOrder({
        orderNumber: localMatch.id || localMatch.orderNumber,
        status: String(localMatch.status || 'pending').toLowerCase(),
        customerName: localMatch.customerName,
        city: localMatch.city,
        address: localMatch.address,
        paymentMethod: localMatch.paymentMethod || 'COD',
        subtotalPkr: localMatch.subtotal ?? localMatch.total ?? 0,
        shippingPkr: localMatch.deliveryFee ?? 0,
        discountPkr: localMatch.discount ?? 0,
        totalPkr: localMatch.total ?? 0,
        createdAt: localMatch.createdAt || new Date().toISOString(),
        items: (localMatch.items || []).map((item, idx) => ({
          id: item.id || item.productId || idx,
          product_name: item.name || item.product_name,
          sku: item.sku,
          yards: item.qty ?? item.yards ?? 1,
          line_total_pkr: item.lineTotal ?? item.line_total_pkr ?? 0,
        })),
      });
      setLoading(false);
      return;
    }

    // 2. Fallback to SQLite backend for orders placed from other devices/browsers
    try {
      const data = await apiClient.post('/orders/track', {
        orderNumber: targetNum,
        phone: phone.trim(),
      });
      setOrder(data.order);
    } catch (err) {
      setError(
        err.message ||
          'No matching order found. Please check your Order Number and phone number.'
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = order
    ? STEPS.indexOf(String(order.status || '').toLowerCase())
    : -1;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2119] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('#/')}
          className="text-xs text-[#8B6F4E] font-medium hover:underline mb-6 inline-block"
        >
          ← Back to Storefront
        </button>

        <div className="bg-white border border-[#E6DAC8] rounded-2xl shadow-sm p-8">
          <div className="text-center mb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8B6F4E] font-medium">
              Ali Lace · Order Lookup
            </p>
            <h1 className="text-2xl font-serif mt-2">Track Your Order</h1>
            <p className="text-sm text-[#6B5B4B] mt-1">
              Enter your Order Number and the phone number used at checkout—no account required.
            </p>
          </div>

          <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Order # (e.g. AL-12345)"
              className="px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone (03XXXXXXXX)"
              className="px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] text-sm focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
            <button
              type="submit"
              disabled={loading}
              className="py-2.5 px-5 rounded-lg bg-[#2C2119] text-[#FAF7F2] text-sm font-medium hover:bg-[#3F3025] transition disabled:opacity-60"
            >
              {loading ? 'Checking...' : 'Track Order'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {order && (
            <div className="mt-8 pt-6 border-t border-[#EEE5D8] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{order.orderNumber}</h2>
                  <p className="text-xs text-[#7A6855]">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} · {order.city}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-[#F5EFE6] text-[#2C2119] border border-[#DFD2BC]">
                  {STEP_LABELS[String(order.status || '').toLowerCase()] || order.status}
                </span>
              </div>

              {String(order.status || '').toLowerCase() !== 'cancelled' && (
                <div className="flex items-center justify-between gap-1">
                  {STEPS.map((step, idx) => {
                    const done = currentStepIdx >= idx;
                    return (
                      <div key={step} className="flex-1 text-center">
                        <div
                          className={`h-2 rounded-full mb-1.5 ${
                            done ? 'bg-[#2C2119]' : 'bg-[#EAE1D3]'
                          }`}
                        />
                        <span
                          className={`text-[11px] font-medium ${
                            done ? 'text-[#2C2119]' : 'text-[#9B8B78]'
                          }`}
                        >
                          {STEP_LABELS[step]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="bg-[#FAF7F2] rounded-xl p-4 space-y-2 text-sm">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.product_name} × {item.yards} yd
                    </span>
                    <span className="font-medium">
                      PKR {Number(item.line_total_pkr || 0).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-[#E6DAC8] flex justify-between font-semibold">
                  <span>Total ({order.paymentMethod})</span>
                  <span>PKR {Number(order.totalPkr || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}