import React from 'react';
import { Search, X, Ruler, ShoppingBag } from '../common/Icons.jsx';

export default function Header({
  settings,
  searchQuery,
  setSearchQuery,
  cartCount,
  onScrollLookbook,
  onOpenCalc,
  onOpenCart,
  customer,
  onOpenAccount,
}) {
  const firstName = customer?.name ? customer.name.split(' ')[0] : '';

  return (
    <>
      <div className="bg-cobalt text-[#EBF0F6] text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide border-b border-[#9B8663]/40">
        {settings.announcement}
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-porcelain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-t-full rounded-b-md bg-cobalt text-[#EBF0F6] flex items-center justify-center border border-[#9B8663]/60 font-marble text-base font-bold">
              AL
            </div>
            <div className="flex flex-col items-start leading-none">
              <span className="font-marble text-2xl font-bold tracking-[0.12em] text-cobalt">
                {settings.storeName}
              </span>
              <span className="text-[9px] tracking-[0.26em] text-antique uppercase font-semibold">
                Sang-e-Mar Mar
              </span>
            </div>
          </button>

          <div className="hidden lg:flex flex-1 max-w-md mx-4 relative">
            <Search className="w-4 h-4 text-slate-ink absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SKU or trim (e.g. SM-101, BL-204)..."
              className="w-full pl-10 pr-8 py-2 text-xs bg-[#F6F8FB] border border-porcelain rounded-full focus:outline-none focus:border-[#1E3A63]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onScrollLookbook}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-royal hover:text-cobalt transition"
            >
              Lookbook
            </button>
            <button
              onClick={onOpenCalc}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-porcelain hover:border-[#1E3A63] text-xs font-semibold text-cobalt transition"
            >
              <Ruler className="w-3.5 h-3.5 text-antique" />
              <span className="hidden sm:inline">Yardage Tool</span>
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={customer ? 'My Account' : 'Sign In'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-porcelain hover:border-[#1E3A63] text-xs font-semibold text-cobalt transition"
            >
              <svg
                className="w-4 h-4 text-antique"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span className="hidden sm:inline">
                {customer ? firstName || 'Account' : 'Sign In'}
              </span>
            </button>

            <button
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cobalt text-white hover:bg-cobalt-royal text-xs font-semibold transition shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#C9B693]" />
              <span>Bag</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-antique text-white rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="lg:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-ink absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SKU (SM-101, BL-204) or trim..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#F6F8FB] border border-porcelain rounded-full focus:outline-none focus:border-[#1E3A63]"
            />
          </div>
        </div>
      </header>
    </>
  );
}