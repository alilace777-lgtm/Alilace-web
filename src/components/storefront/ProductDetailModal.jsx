import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Ruler, MessageCircle } from '../common/Icons.jsx';
import TextileSwatchSVG from '../common/TextileSwatchSVG.jsx';
import { getTierDiscountPct } from '../../utils/pricing.js';
import { DEFAULT_TIERS } from '../../data/initialProducts.js';

export default function ProductDetailModal({
  product,
  currency,
  whatsappNumber = '',
  onClose,
  onAddToCart,
  onOpenCalc,
}) {
  const [color, setColor] = useState(product.colors[0]?.name || 'Default');
  const [width, setWidth] = useState(product.widths[0] || 'Standard');
  const [qty, setQty] = useState(product.stock > 0 ? 1 : 0);
  const [imgFailed, setImgFailed] = useState(false);

  const imageUrl = (product.imageUrl || '').trim();
  const showPhoto = Boolean(imageUrl) && !imgFailed;

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  useEffect(() => {
    setQty((q) => {
      if (product.stock <= 0) return 0;
      return Math.min(product.stock, Math.max(1, q));
    });
  }, [product.stock]);

  const activeHex = product.colors.find((c) => c.name === color)?.hex || '#1E3A63';
  const discountPct = getTierDiscountPct(product, qty);
  const rawTotal = product.price * qty;
  const finalTotal = rawTotal - Math.round((rawTotal * discountPct) / 100);

  const waDigits = String(whatsappNumber || '').replace(/\D/g, '');
  const buildWaUrl = (msg) =>
    waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}` : '';

  const restockUrl = buildWaUrl(
    `Assalam-o-Alaikum! Please notify me when ${product.sku} - ${product.name} (${color}, ${width}) is back in stock.`
  );
  const wholesaleUrl = buildWaUrl(
    `Assalam-o-Alaikum! I would like to inquire about wholesale / custom dyeing for ${product.sku} - ${product.name} (${color}, ${width}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A2E]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-marble-soft border border-[#9B8663]/45 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-white border-b md:border-b-0 md:border-r border-porcelain min-h-[260px]">
          {showPhoto ? (
            <img
              src={imageUrl}
              alt={product.name}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <TextileSwatchSVG
              category={product.category}
              color={activeHex}
              className="w-full h-full"
            />
          )}
          <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-cobalt text-white text-xs font-mono font-semibold border border-[#9B8663]/40">
            {product.sku}
          </span>
          {product.stock > 0 && product.stock <= 15 && (
            <span className="absolute top-4 right-4 px-2.5 py-1 rounded bg-amber-700 text-white text-[11px] font-bold">
              Only {product.stock} {product.unit}s left
            </span>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between gap-4 max-h-[85vh] overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-antique">
                  {product.category}
                </p>
                <h2 className="font-marble text-3xl font-bold text-cobalt leading-tight">
                  {product.name}
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-porcelain text-slate-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-cobalt">
                {currency} {product.price.toLocaleString()}
              </span>
              <span className="text-xs text-slate-ink">/ {product.unit}</span>
            </div>
            <p className="text-xs text-slate-ink leading-relaxed">{product.description}</p>

            <div>
              <span className="block text-xs font-semibold text-cobalt mb-2">
                Tone: <span className="font-normal text-slate-ink">{color}</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition ${
                      color === c.name
                        ? 'border-[#1E3A63] bg-porcelain font-semibold text-cobalt'
                        : 'border-porcelain bg-white text-slate-ink'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#BAC8D9]"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-cobalt mb-2">Width / Size</span>
              <div className="flex flex-wrap gap-2">
                {product.widths.map((w) => (
                  <button
                    key={w}
                    onClick={() => setWidth(w)}
                    className={`px-3 py-1 rounded-lg text-xs border transition ${
                      width === w
                        ? 'bg-cobalt text-white border-[#132540]'
                        : 'bg-white border-porcelain text-cobalt'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-porcelain rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-antique mb-2">
                Wholesale Tier Pricing
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {(product.wholesaleTiers || DEFAULT_TIERS).map((tier) => {
                  const active = qty >= tier.minQty;
                  return (
                    <div
                      key={tier.minQty}
                      className={`rounded-lg py-1.5 border ${
                        active
                          ? 'bg-porcelain border-[#1E3A63] font-bold text-cobalt'
                          : 'bg-[#F6F8FB] border-porcelain text-slate-ink'
                      }`}
                    >
                      <div>
                        {tier.minQty}+ {product.unit}s
                      </div>
                      <div className="text-royal">{tier.discountPct}% OFF</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="inline-flex items-center border border-porcelain rounded-full bg-white">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={product.stock <= 0 || qty <= 1}
                  aria-label="Decrease quantity"
                  className="p-2 hover:text-royal disabled:opacity-35"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-cobalt">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={product.stock <= 0 || qty >= product.stock}
                  aria-label="Increase quantity"
                  className="p-2 hover:text-royal disabled:opacity-35"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={onOpenCalc}
                className="text-xs font-semibold text-royal hover:underline flex items-center gap-1"
              >
                <Ruler className="w-3.5 h-3.5 text-antique" /> Yardage Calculator
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {product.stock <= 0 && restockUrl ? (
              <a
                href={restockUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition flex items-center justify-center gap-2 shadow-md"
              >
                <MessageCircle className="w-4 h-4 text-[#C9B693]" /> Out of Stock — Notify on WhatsApp
              </a>
            ) : (
              <button
                onClick={() => onAddToCart({ color, width, qty })}
                disabled={product.stock <= 0 || qty <= 0}
                className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition disabled:opacity-40 flex items-center justify-center gap-2 shadow-md"
              >
                {product.stock <= 0
                  ? 'Out of Stock'
                  : `Add to Bag · ${currency} ${finalTotal.toLocaleString()}`}
                {product.stock > 0 && discountPct > 0 && (
                  <span className="text-[11px] text-[#C9B693]">({discountPct}% off)</span>
                )}
              </button>
            )}

            {wholesaleUrl && product.stock > 0 && (
              <a
                href={wholesaleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 rounded-xl bg-white border border-porcelain hover:border-[#1E3A63] text-[11px] font-semibold text-royal transition flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-antique" />
                Wholesale / Custom Dyeing Inquiry
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}