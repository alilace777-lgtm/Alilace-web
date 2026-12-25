import React, { useState } from 'react';
import { X } from '../common/Icons.jsx';
import { YARDAGE_PRESETS } from '../../data/constants.js';

export default function YardageCalculatorModal({
  products,
  initialProductId,
  onClose,
  onApply,
}) {
  const [selectedIds, setSelectedIds] = useState(['shirt']);
  const [sparePct, setSparePct] = useState(10);
  const [targetProductId, setTargetProductId] = useState(
    initialProductId || products[0]?.id || ''
  );

  const toggle = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const baseYards = YARDAGE_PRESETS.filter((i) => selectedIds.includes(i.id)).reduce(
    (sum, item) => sum + item.yards,
    0
  );
  const totalYards = Math.ceil(baseYards * (1 + sparePct / 100));
  const selectedProduct = products.find((p) => p.id === targetProductId);
  const availableStock = selectedProduct ? Math.max(0, selectedProduct.stock) : 0;
  const qtyToAdd = Math.min(totalYards, availableStock);
  const exceedsStock = selectedProduct && totalYards > availableStock;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A2E]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-marble-soft border border-[#9B8663]/45 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-antique">
              Tailoring Helper
            </p>
            <h2 className="font-marble text-3xl font-bold text-cobalt">
              Yardage Calculator
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close calculator"
            className="p-1.5 rounded-full hover:bg-porcelain"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {YARDAGE_PRESETS.map((item) => (
            <label
              key={item.id}
              className="flex items-center justify-between p-3 rounded-xl bg-white border border-porcelain cursor-pointer hover:border-[#1E3A63]"
            >
              <div className="flex items-center gap-3 text-xs font-medium text-cobalt">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggle(item.id)}
                  className="accent-[#132540]"
                />
                <span>{item.label}</span>
              </div>
              <span className="text-xs font-bold text-royal">{item.yards} yds</span>
            </label>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 bg-porcelain rounded-xl p-4 border border-porcelain">
          <div>
            <label className="block text-[11px] font-semibold text-slate-ink mb-1">
              Spare Allowance (%)
            </label>
            <select
              value={sparePct}
              onChange={(e) => setSparePct(Number(e.target.value))}
              className="text-xs font-semibold bg-white border border-porcelain rounded-lg px-2.5 py-1.5"
            >
              <option value={0}>0% (Exact)</option>
              <option value={10}>10% (Recommended)</option>
              <option value={15}>15% (Safe Margin)</option>
            </select>
          </div>
          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-wider text-slate-ink">
              Recommended Length
            </span>
            <span className="font-marble text-3xl font-bold text-cobalt">
              {totalYards} <span className="text-base text-royal">yards</span>
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-cobalt">
            Apply to Archive Piece
          </label>
          <select
            value={targetProductId}
            onChange={(e) => setTargetProductId(e.target.value)}
            className="w-full text-xs bg-white border border-porcelain rounded-xl px-3 py-2.5"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.sku} — {p.name} ({p.stock} {p.unit}s in stock)
              </option>
            ))}
          </select>
          {exceedsStock && availableStock > 0 && (
            <p className="text-[11px] text-amber-700 font-medium">
              Only {availableStock} {selectedProduct.unit}s available; button will add the remaining stock.
            </p>
          )}
          {selectedProduct && availableStock <= 0 && (
            <p className="text-[11px] text-red-700 font-medium">
              This item is currently out of stock.
            </p>
          )}
        </div>

        <button
          disabled={!selectedProduct || availableStock <= 0 || qtyToAdd <= 0}
          onClick={() => selectedProduct && qtyToAdd > 0 && onApply(selectedProduct, qtyToAdd)}
          className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal disabled:opacity-40 transition"
        >
          {selectedProduct && availableStock <= 0
            ? 'Out of Stock'
            : `Add ${qtyToAdd} ${selectedProduct?.unit || 'yard'}s to Bag`}
        </button>
      </div>
    </div>
  );
}