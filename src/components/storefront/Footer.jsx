import React from 'react';

export default function Footer({ settings = {}, onOpenAdminLogin }) {
  const storeName = settings.storeName || 'ALI LACE';

  return (
    <footer className="bg-cobalt text-[#EBF0F6] border-t border-[#9B8663]/40 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="font-marble text-2xl font-bold tracking-[0.12em]">
              {storeName}
            </p>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9B693] mt-1">
              Sang-e-Mar Mar Atelier
            </p>
            <p className="text-xs text-[#C5D2E2] leading-relaxed mt-3 max-w-xs">
              Curated laces, bridal borders, and handcrafted trims cut fresh to your yardage and delivered nationwide across Pakistan.
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#C9B693] font-semibold mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2 text-xs text-[#EBF0F6]/90">
              <li>
                <a href="#/track" className="hover:text-[#C9B693] transition">
                  Track Your Order
                </a>
              </li>
              <li>
                <a href="#/shipping" className="hover:text-[#C9B693] transition">
                  Shipping &amp; Delivery
                </a>
              </li>
              <li>
                <a href="#/returns" className="hover:text-[#C9B693] transition">
                  Returns &amp; Exchanges
                </a>
              </li>
              <li>
                <a href="#/faq" className="hover:text-[#C9B693] transition">
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#C9B693] font-semibold mb-3">
              Account &amp; Orders
            </h3>
            <ul className="space-y-2 text-xs text-[#EBF0F6]/90">
              <li>
                <a href="#/login" className="hover:text-[#C9B693] transition">
                  Customer Sign In
                </a>
              </li>
              <li>
                <a href="#/signup" className="hover:text-[#C9B693] transition">
                  Create Account
                </a>
              </li>
              <li>
                <a href="#/account" className="hover:text-[#C9B693] transition">
                  My Orders &amp; Saved Trims
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#C5D2E2]">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          {onOpenAdminLogin && (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="opacity-60 hover:opacity-100 hover:text-[#C9B693] transition"
            >
              Staff Vault
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}