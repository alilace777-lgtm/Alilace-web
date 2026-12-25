import React from 'react';
import { ShoppingBag, X, Minus, Plus } from '../common/Icons.jsx';

export default function CartDrawer({
  summary,
  products = [],
  settings,
  onClose,
  onUpdateQty,
  onCheckout,
}) {
  const remainingForFree = Math.max(
    0,
    settings.freeDeliveryThreshold - summary.afterDiscount
  );
  const progressPct = Math.min(
    100,
    (summary.afterDiscount / Math.max(1, settings.freeDeliveryThreshold)) * 100
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A2E]/50 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F6F8FB] h-full shadow-2xl flex flex-col animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-porcelain flex items-center justify-between bg-white">
          <h3 className="font-marble text-2xl font-bold text-cobalt flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-antique" /> Your Atelier Bag
          </h3>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 rounded-full hover:bg-porcelain"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-porcelain border-b border-porcelain">
          <p className="text-xs text-cobalt font-medium mb-1.5">
            {remainingForFree === 0
              ? 'Complimentary insured dispatch unlocked.'
              : `Add ${settings.currency} ${remainingForFree.toLocaleString()} more for complimentary dispatch`}
          </p>
          <div className="h-1.5 rounded-full bg-white overflow-hidden border border-porcelain">
            <div
              className="h-full bg-royal transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {summary.verifiedItems.length === 0 ? (
            <div className="text-center py-16 text-slate-ink text-sm">
              Your bag is currently empty.
            </div>
          ) : (
            summary.verifiedItems.map((item) => {
              const key = `${item.productId}__${item.color}__${item.width}`;
              const product = products.find((p) => p.id === item.productId);
              const usedForProduct = summary.verifiedItems
                .filter((x) => x.productId === item.productId)
                .reduce((sum, x) => sum + x.qty, 0);
              const canIncrement = product ? usedForProduct < product.stock : false;
              return (
                <div
                  key={key}
                  className="bg-white border border-porcelain rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-antique font-bold">
                      {item.sku}
                    </p>
                    <p className="text-sm font-semibold text-cobalt truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-ink">
                      {item.color} · {item.width}
                    </p>
                    <p className="text-xs font-bold text-cobalt mt-1">
                      {settings.currency} {item.lineTotal.toLocaleString()}
                      {item.discountPct > 0 && (
                        <span className="ml-1.5 text-[10px] text-royal font-semibold">
                          -{item.discountPct}% tier
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="inline-flex items-center border border-porcelain rounded-full bg-[#F6F8FB] shrink-0">
                    <button
                      onClick={() => onUpdateQty(key, -1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 hover:text-royal"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-bold text-cobalt">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => onUpdateQty(key, 1)}
                      disabled={!canIncrement}
                      aria-label="Increase quantity"
                      className="p-1.5 hover:text-royal disabled:opacity-35"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {summary.verifiedItems.length > 0 && (
          <div className="p-5 bg-white border-t border-porcelain space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-ink">
              <span>Subtotal</span>
              <span>
                {settings.currency} {summary.subtotal.toLocaleString()}
              </span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-royal font-semibold">
                <span>Wholesale Tier Savings</span>
                <span>
                  - {settings.currency} {summary.discount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-ink">
              <span>Insured Dispatch</span>
              <span>
                {summary.deliveryFee === 0
                  ? 'FREE'
                  : `${settings.currency} ${summary.deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-cobalt pt-2 border-t border-porcelain">
              <span>Verified Total</span>
              <span>
                {settings.currency} {summary.total.toLocaleString()}
              </span>
            </div>
            <button
              onClick={onCheckout}
              className="w-full mt-2 py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition"
            >
              Proceed to Checkout (COD / WhatsApp)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}