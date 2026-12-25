import React from 'react';
import { Sparkles, ChevronRight, Truck, Ruler, Banknote, ShieldCheck } from '../common/Icons.jsx';
import SafeEditorialImage from '../common/SafeEditorialImage.jsx';
import TextileSwatchSVG from '../common/TextileSwatchSVG.jsx';

const DEFAULT_HERO_IMAGE =
  'https://images.pexels.com/photos/22064228/pexels-photo-22064228.jpeg?auto=compress&cs=tinysrgb&w=900';

export default function HeroSection({
  settings,
  products,
  onScrollCatalog,
  onScrollLookbook,
  onOpenProduct,
}) {
  const heroImageUrl = (settings?.heroImageUrl || '').trim() || DEFAULT_HERO_IMAGE;
  const heroLabel = (settings?.heroLabel || '').trim() || 'Featured Muse';
  const heroTitle =
    (settings?.heroTitle || '').trim() || 'Royal Cobalt Kurta in Scallop Lace';

  return (
    <section className="relative border-b border-porcelain overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-porcelain text-[11px] font-semibold text-royal tracking-[0.14em] uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-antique" /> Antique Porcelain &amp; Marble Edit
          </div>

          <h1 className="font-marble text-4xl sm:text-5xl lg:text-[62px] font-bold leading-[1.03] text-cobalt tracking-tight">
            Carved in Marble, <br />
            <span className="italic font-semibold text-royal">Finished in Thread.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-ink max-w-lg leading-relaxed">
            An architectural collection of cobalt zari tilla borders, dyeable milky scalloped laces,
            silver gota kinari, and porcelain buttons curated for discerning Pakistani ateliers and
            bridal wardrobes.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={onScrollCatalog}
              className="px-7 py-3 rounded-full bg-cobalt text-white text-xs sm:text-sm font-semibold hover:bg-cobalt-royal transition flex items-center gap-2 shadow-md"
            >
              Explore the Archive <ChevronRight className="w-4 h-4 text-[#C9B693]" />
            </button>
            <button
              onClick={onScrollLookbook}
              className="px-6 py-3 rounded-full bg-white border border-porcelain hover:border-[#1E3A63] text-cobalt text-xs sm:text-sm font-semibold transition flex items-center gap-2"
            >
              View Suit Lookbook
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-porcelain text-[11px] font-semibold text-slate-ink">
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-royal shrink-0" />
              Insured Dispatch
            </div>
            <div className="flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-royal shrink-0" />
              Continuous Cuts
            </div>
            <div className="flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-royal shrink-0" />
              Cash on Delivery
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-royal shrink-0" />
              Verified Totals
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-md">
            <div className="relative h-[430px] sm:h-[490px] w-full arch-top rounded-b-2xl overflow-hidden border-2 border-[#D2DCE8] bg-white p-2.5 porcelain-frame">
              <div className="w-full h-full arch-top rounded-b-xl overflow-hidden relative bg-porcelain">
                <SafeEditorialImage
                  src={heroImageUrl}
                  alt={heroTitle}
                  fallbackCategory="Lace"
                  fallbackColor="#1E3A63"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#132540]/85 via-[#132540]/35 to-transparent p-5 text-white">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#CBD8E8] font-semibold">
                    {heroLabel}
                  </p>
                  <p className="font-marble text-xl font-bold leading-snug">
                    {heroTitle}
                  </p>
                </div>
              </div>
            </div>

            <div
              onClick={() => {
                const found = products.find((p) => p.sku === 'SM-101');
                if (found) onOpenProduct(found);
              }}
              className="hidden sm:flex items-center gap-3 absolute -left-8 bottom-10 bg-white/95 backdrop-blur border border-[#9B8663]/50 rounded-2xl p-2.5 shadow-xl cursor-pointer hover:border-[#1E3A63] transition max-w-[235px]"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-porcelain shrink-0">
                <TextileSwatchSVG category="Tilla" color="#1E3A63" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-widest text-antique font-bold">SM-101</p>
                <p className="font-marble text-sm font-bold text-cobalt leading-tight truncate">
                  Makrana Zari Tilla
                </p>
                <p className="text-[11px] font-semibold text-royal mt-0.5">
                  {settings.currency} 185 / Yard
                </p>
              </div>
            </div>

            <div className="hidden sm:flex flex-col items-center justify-center absolute -right-4 top-12 w-20 h-20 rounded-full bg-white border border-[#9B8663]/60 shadow-lg text-center">
              <span className="font-marble text-lg font-bold text-cobalt leading-none">2026</span>
              <span className="text-[8px] uppercase tracking-[0.2em] text-antique font-bold mt-0.5">
                Atelier
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}