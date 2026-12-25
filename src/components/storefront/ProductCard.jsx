import React, { useState, useEffect } from 'react';
import { Plus } from '../common/Icons.jsx';
import TextileSwatchSVG from '../common/TextileSwatchSVG.jsx';

export default function ProductCard({ product, currency, onOpen, onQuickAdd }) {
  const [colorIdx, setColorIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const imageUrl = (product.imageUrl || '').trim();
  const showPhoto = Boolean(imageUrl) && !imgFailed;

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const activeColor = product.colors[colorIdx] || { name: 'Royal Cobalt', hex: '#1E3A63' };
  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock <= 15;
  const maxTier = Math.max(0, ...(product.wholesaleTiers || []).map((t) => t.discountPct));

  return (
    <div className="bg-white border border-porcelain rounded-2xl overflow-hidden flex flex-col hover:shadow-lg hover:border-[#1E3A63]/55 transition group">
      <div
        onClick={onOpen}
        className="relative h-44 cursor-pointer overflow-hidden border-b border-porcelain p-1.5 bg-[#EBF0F6]/50"
      >
        <div className="w-full h-full rounded-xl overflow-hidden relative bg-white">
          {showPhoto ? (
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover group-hover:scale-105 transition duration-500 ${
                isOut ? 'opacity-60 grayscale-[35%]' : ''
              }`}
            />
          ) : (
            <TextileSwatchSVG
              category={product.category}
              color={activeColor.hex}
              className={`w-full h-full group-hover:scale-105 transition duration-500 ${
                isOut ? 'opacity-60' : ''
              }`}
            />
          )}
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#132540]/90 text-white text-[10px] font-mono font-semibold border border-[#9B8663]/40">
            {product.sku}
          </span>
          {isOut && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-red-700 text-white text-[10px] font-bold">
              Out of Stock
            </span>
          )}
          {isLow && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-amber-700 text-white text-[10px] font-bold">
              Only {product.stock} left
            </span>
          )}
          {!isOut && !isLow && maxTier > 0 && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-white/95 text-royal border border-porcelain text-[10px] font-bold">
              Up to {maxTier}% off
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-antique font-semibold">
            {product.category}
          </p>
          <h3
            onClick={onOpen}
            className="font-marble text-xl font-bold text-cobalt cursor-pointer hover:text-royal transition leading-snug mt-0.5"
          >
            {product.name}
          </h3>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="text-base font-bold text-cobalt">
              {currency} {product.price.toLocaleString()}
            </span>
            <span className="text-xs text-slate-ink">/ {product.unit}</span>
          </div>
          <p
            className={`text-[11px] mt-1 font-medium ${
              isOut ? 'text-red-700' : isLow ? 'text-amber-700' : 'text-royal'
            }`}
          >
            {isOut
              ? 'Sold out — tap to request restock'
              : `${product.stock.toLocaleString()} ${product.unit}s ready`}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-porcelain">
          <div className="flex items-center gap-1.5">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                title={c.name}
                onClick={(e) => {
                  e.stopPropagation();
                  setColorIdx(idx);
                }}
                className={`w-5 h-5 rounded-full border transition ${
                  idx === colorIdx ? 'ring-2 ring-[#1E3A63] ring-offset-1' : 'border-[#BAC8D9]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          <button
            onClick={() => onQuickAdd(activeColor.name)}
            disabled={isOut}
            className="px-3.5 py-1.5 rounded-full bg-cobalt text-white text-xs font-semibold hover:bg-cobalt-royal disabled:opacity-40 transition flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> {isOut ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}