import React, { useState } from 'react';
import { ORDER_STATUSES } from '../../data/constants.js';
import PackingSlipModal from './PackingSlipModal.jsx';

export default function AdminOrders({ orders, settings, orderService }) {
  const [filter, setFilter] = useState('All');
  const [slipOrder, setSlipOrder] = useState(null);
  const shown = orders.filter((o) => filter === 'All' || o.status === filter);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-marble text-3xl font-bold text-cobalt">Orders Management</h1>
          <p className="text-sm text-slate-ink">
            Review COD orders, verified tier discounts, and fulfillment status.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold bg-white border border-porcelain rounded-xl"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {shown.length === 0 ? (
        <div className="bg-white border border-porcelain rounded-2xl p-10 text-center text-xs text-slate-ink">
          No orders match the selected status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((o) => (
            <div
              key={o.id}
              className="bg-white border border-porcelain rounded-2xl p-5 space-y-3 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-porcelain pb-3">
                <div>
                  <span className="font-mono font-bold text-royal text-sm">{o.id}</span>
                  <span className="ml-3 font-semibold text-cobalt text-sm">{o.customerName}</span>
                  <span className="ml-2 text-xs text-slate-ink">
                    ({o.city} · {o.phone})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSlipOrder(o)}
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-porcelain hover:border-[#1E3A63] text-cobalt rounded-lg transition"
                  >
                    Print Slip
                  </button>
                  <select
                    value={o.status}
                    onChange={(e) => orderService.updateStatus(o.id, e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#F6F8FB] border border-porcelain rounded-lg"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-ink space-y-1">
                {o.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {item.sku} — {item.name} ({item.color}, {item.width}) × {item.qty} {item.unit}
                    </span>
                    <span className="font-semibold text-cobalt">
                      {settings.currency} {item.lineTotal.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between pt-2 border-t border-porcelain text-xs gap-2">
                <span className="text-slate-ink">{o.address}</span>
                <span className="font-bold text-cobalt">
                  Total: {settings.currency} {o.total.toLocaleString()}
                  {o.discount > 0 && (
                    <span className="ml-2 text-royal font-semibold">
                      (Saved {settings.currency} {o.discount})
                    </span>
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {slipOrder && (
        <PackingSlipModal
          order={slipOrder}
          settings={settings}
          onClose={() => setSlipOrder(null)}
        />
      )}
    </div>
  );
}