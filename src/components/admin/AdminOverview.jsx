import React from 'react';
import { Banknote, ShoppingCart, Box, AlertTriangle } from '../common/Icons.jsx';
import { CATEGORIES, ORDER_STATUSES } from '../../data/constants.js';

export default function AdminOverview({ products, orders, settings }) {
  const revenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStock = products.filter((p) => p.stock <= 40);
  const statusCounts = ORDER_STATUSES.map((st) => ({
    status: st,
    count: orders.filter((o) => o.status === st).length,
  }));
  const catInventory = CATEGORIES.filter((c) => c !== 'All').map((cat) => ({
    cat,
    units: products
      .filter((p) => p.category === cat)
      .reduce((sum, p) => sum + p.stock, 0),
  }));
  const maxUnits = Math.max(1, ...catInventory.map((c) => c.units));

  const kpis = [
    { label: 'Total Revenue', val: `${settings.currency} ${revenue.toLocaleString()}`, icon: Banknote },
    { label: 'Total Orders', val: orders.length, icon: ShoppingCart },
    { label: 'Archive SKUs', val: products.length, icon: Box },
    { label: 'Low Stock Alerts', val: lowStock.length, icon: AlertTriangle, warn: lowStock.length > 0 },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-marble text-3xl font-bold text-cobalt">Atelier Overview</h1>
        <p className="text-sm text-slate-ink mt-0.5">
          Live inventory, revenue, and fulfillment snapshot.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, val, icon: Icon, warn }) => (
          <div
            key={label}
            className="bg-white border border-porcelain rounded-2xl p-5 flex items-center justify-between shadow-sm"
          >
            <div>
              <p className="text-xs font-semibold text-slate-ink">{label}</p>
              <p className={`font-marble text-2xl font-bold mt-1 ${warn ? 'text-amber-700' : 'text-cobalt'}`}>
                {val}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-porcelain flex items-center justify-center">
              <Icon className={`w-5 h-5 ${warn ? 'text-amber-700' : 'text-royal'}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-porcelain rounded-2xl p-5 shadow-sm">
          <h3 className="font-marble text-xl font-bold text-cobalt mb-4">
            Category Stock (Units)
          </h3>
          <div className="space-y-3">
            {catInventory.map((row) => (
              <div key={row.cat} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-cobalt">{row.cat}</span>
                  <span className="text-slate-ink">{row.units.toLocaleString()}</span>
                </div>
                <div className="h-2.5 rounded-full bg-porcelain overflow-hidden">
                  <div
                    className="h-full bg-royal rounded-full"
                    style={{ width: `${(row.units / maxUnits) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-porcelain rounded-2xl p-5 shadow-sm">
          <h3 className="font-marble text-xl font-bold text-cobalt mb-4">
            Order Status Breakdown
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {statusCounts.map((s) => (
              <div
                key={s.status}
                className="rounded-xl bg-[#F6F8FB] border border-porcelain p-3 text-center"
              >
                <div className="text-xl font-bold text-cobalt">{s.count}</div>
                <div className="text-[11px] font-semibold text-slate-ink mt-0.5">{s.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}