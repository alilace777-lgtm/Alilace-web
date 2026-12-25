import React, { forwardRef } from 'react';
import { ArrowUpRight } from '../common/Icons.jsx';
import SafeEditorialImage from '../common/SafeEditorialImage.jsx';
import { LOOKBOOK_EDITORIAL } from '../../data/lookbook.js';

const LookbookSection = forwardRef(function LookbookSection(
  { products = [], settings = {}, onOpenProduct },
  ref
) {
  const looks =
    Array.isArray(settings?.lookbookItems) && settings.lookbookItems.length > 0
      ? settings.lookbookItems
      : LOOKBOOK_EDITORIAL;

  return (
    <section ref={ref} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-antique font-semibold">
            Editorial Lookbook
          </p>
          <h2 className="font-marble text-3xl sm:text-4xl font-bold text-cobalt mt-1">
            Silhouettes Finished in Ali Lace
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-ink max-w-md">
          See how fine cobalt borders, scalloped milky edging, and antique silver gota transform
          everyday kameez and festive dupattas. Tap any look to shop the exact lace.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {looks.map((look, idx) => {
          const matchedProduct =
            products.find((p) => p.id === look.featuredProductId) || products[0];

          return (
            <div
              key={look.id || `look-${idx}`}
              onClick={() => matchedProduct && onOpenProduct && onOpenProduct(matchedProduct)}
              className="group bg-white border border-porcelain rounded-t-[110px] rounded-b-2xl p-2 cursor-pointer hover:border-[#1E3A63] hover:shadow-xl transition porcelain-frame flex flex-col"
            >
              <div className="relative h-72 arch-top rounded-b-xl overflow-hidden bg-porcelain">
                <SafeEditorialImage
                  src={look.imageUrl}
                  alt={look.alt || look.title}
                  fallbackCategory={look.category || 'Lace'}
                  fallbackColor={look.accentColor || '#1E3A63'}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-700"
                />
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/95 text-cobalt text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap shadow border border-porcelain">
                  {look.tag}
                </span>
              </div>

              <div className="p-3.5 text-center space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-marble text-lg font-bold text-cobalt leading-tight">
                    {look.title}
                  </h3>
                  <p className="text-[11px] text-slate-ink mt-0.5">{look.subtitle}</p>
                </div>
                <div className="pt-2 border-t border-[#D2DCE8]/70 flex items-center justify-center gap-1 text-[11px] font-semibold text-royal group-hover:text-antique transition">
                  <span>{look.laceNote}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
});

export default LookbookSection;