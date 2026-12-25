import React, { useState, useEffect, useRef } from 'react';
import { Plus, ChevronLeft, ChevronRight, Pause, Play } from '../common/Icons.jsx';
import MughalDivider from '../common/MughalDivider.jsx';
import TextileSwatchSVG from '../common/TextileSwatchSVG.jsx';

export default function RevolvingArrivalsCarousel({
  items,
  currency,
  onOpenProduct,
  onQuickAdd,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const touchStartX = useRef(0);
  const count = items.length;
  const paused = userPaused || interactionPaused;
  const safeActiveIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count > 0 && activeIndex >= count) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4200);
    return () => {
      clearInterval(timer);
    };
  }, [paused, count]);

  if (count === 0) return null;

  const step = (delta) => setActiveIndex((prev) => ((prev % count) + delta + count) % count);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setInteractionPaused(true);
  };

  const handleTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 45) {
      step(dx < 0 ? 1 : -1);
    }
    setInteractionPaused(false);
  };

  const getOffset = (idx) => {
    let diff = idx - safeActiveIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <section
      className="py-14 border-b border-porcelain bg-gradient-to-b from-[#FFFFFF] via-[#F2F6FB] to-[#FFFFFF] overflow-hidden"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="New Arrivals Revolving Showcase"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <MughalDivider label="New Arrivals" />
          <h2 className="font-marble text-3xl sm:text-4xl font-bold text-cobalt mt-2 tracking-wide">
            Freshly Carved From the Atelier
          </h2>
          <p className="text-xs sm:text-sm text-slate-ink mt-1.5">
            Revolving showcase of our latest antique blue, silver-gilt, and Sang-e-Mar Mar lace editions.
          </p>
        </div>

        <div className="relative h-[400px] sm:h-[420px] flex items-center justify-center carousel-stage">
          {items.map((product, idx) => {
            const offset = getOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 2) return null;

            const isCenter = offset === 0;
            const translateX = offset * 215;
            const scale = isCenter ? 1 : abs === 1 ? 0.84 : 0.68;
            const rotateY = offset * -18;
            const opacity = isCenter ? 1 : abs === 1 ? 0.78 : 0.36;
            const zIndex = 30 - abs * 10;
            const primaryColor = product.colors[0] || { name: 'Royal Cobalt', hex: '#1E3A63' };
            const imageUrl = (product.imageUrl || '').trim();
            const showPhoto = Boolean(imageUrl) && !failedImages[product.id];

            return (
              <article
                key={product.id}
                onClick={() => (isCenter ? onOpenProduct(product) : setActiveIndex(idx))}
                className={`absolute w-[268px] sm:w-[300px] rounded-t-[130px] rounded-b-2xl bg-white border transition-all duration-700 ease-out cursor-pointer overflow-hidden ${
                  isCenter
                    ? 'border-[#9B8663]/70 shadow-[0_24px_50px_-18px_rgba(19,37,64,0.28)]'
                    : 'border-porcelain shadow-lg'
                } ${abs === 2 ? 'hidden md:block' : 'block'}`}
                style={{
                  transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  opacity,
                  zIndex,
                }}
              >
                <div className="h-52 relative overflow-hidden border-b border-porcelain bg-white">
                  {showPhoto ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <TextileSwatchSVG
                      category={product.category}
                      color={primaryColor.hex}
                      className="w-full h-full"
                    />
                  )}
                  <span className="absolute top-5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#132540]/90 text-[#F6F8FB] text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap border border-[#9B8663]/40">
                    {product.arrivalTag || 'New Edition'}
                  </span>
                  <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded bg-white/95 text-cobalt text-[10px] font-mono font-bold border border-porcelain">
                    {product.sku}
                  </span>
                </div>

                <div className="p-5 text-center space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-antique font-semibold">
                    {product.category}
                  </p>
                  <h3 className="font-marble text-xl font-bold text-cobalt leading-tight line-clamp-1">
                    {product.name}
                  </h3>
                  <div className="text-sm font-bold text-royal">
                    {currency} {product.price.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-slate-ink">/ {product.unit}</span>
                  </div>

                  {isCenter && (
                    <div className="pt-2 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenProduct(product);
                        }}
                        className="px-3.5 py-2 rounded-full border border-porcelain hover:border-[#1E3A63] text-[11px] font-semibold text-cobalt transition"
                      >
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(product, { color: primaryColor.name, qty: 1 });
                        }}
                        className="px-4 py-2 rounded-full bg-cobalt text-white hover:bg-cobalt-royal text-[11px] font-semibold transition flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 mt-4">
          <button
            onClick={() => step(-1)}
            aria-label="Previous new arrival"
            className="w-9 h-9 rounded-full bg-white border border-porcelain hover:border-[#1E3A63] flex items-center justify-center text-cobalt shadow-sm transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                aria-label={`View ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeActiveIndex ? 'w-7 bg-cobalt' : 'w-1.5 bg-[#C5D2E2] hover:bg-royal'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => step(1)}
            aria-label="Next new arrival"
            className="w-9 h-9 rounded-full bg-white border border-porcelain hover:border-[#1E3A63] flex items-center justify-center text-cobalt shadow-sm transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'Resume auto-rotate' : 'Pause auto-rotate'}
            className="w-9 h-9 rounded-full bg-porcelain border border-porcelain hover:border-[#9B8663] flex items-center justify-center text-royal transition"
          >
            {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}