import React, { forwardRef } from 'react';
import { SlidersHorizontal } from '../common/Icons.jsx';
import { CATEGORIES, UNIT_OPTIONS, COLOR_FILTER_SWATCHES } from '../../data/constants.js';
import ProductCard from './ProductCard.jsx';

const CatalogSection = forwardRef(function CatalogSection(
  {
    filteredProducts,
    totalProductsCount,
    currency,
    selectedCategory,
    setSelectedCategory,
    selectedUnit,
    setSelectedUnit,
    selectedColor,
    setSelectedColor,
    sortBy,
    setSortBy,
    onResetFilters,
    onOpenProduct,
    onQuickAdd,
  },
  ref
) {
  return (
    <main
      ref={ref}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full border-t border-porcelain"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7">
        <div>
          <p className="text-[10px] uppercase tracking-[0.26em] text-antique font-semibold">
            The Marble Archive
          </p>
          <h2 className="font-marble text-3xl sm:text-4xl font-bold text-cobalt">
            Curated Laces &amp; Trims
          </h2>
        </div>
        <p className="text-xs text-slate-ink">
          Displaying <span className="font-bold text-cobalt">{filteredProducts.length}</span> of{' '}
          {totalProductsCount} designs · Wholesale tiers apply automatically
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 mb-5">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition text-center ${
                active
                  ? 'bg-cobalt text-white border-[#132540] shadow-md'
                  : 'bg-white text-slate-ink border-porcelain hover:border-[#1E3A63] hover:text-cobalt'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-porcelain rounded-2xl p-3.5 mb-8 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-royal">
            <SlidersHorizontal className="w-3.5 h-3.5 text-antique" /> Refine:
          </span>
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="text-xs font-medium bg-[#F6F8FB] border border-porcelain rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A63]"
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u} value={u}>
                {u === 'All' ? 'All Units' : `Per ${u}`}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 pl-2 border-l border-porcelain">
            <span className="text-[11px] text-slate-ink mr-1">Tone:</span>
            <button
              onClick={() => setSelectedColor('All')}
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                selectedColor === 'All'
                  ? 'bg-cobalt text-white border-[#132540]'
                  : 'bg-[#F6F8FB] border-porcelain text-slate-ink'
              }`}
            >
              All
            </button>
            {COLOR_FILTER_SWATCHES.map((sw) => (
              <button
                key={sw.key}
                title={sw.key}
                onClick={() => setSelectedColor(sw.key)}
                className={`w-5 h-5 rounded-full border transition ${
                  selectedColor === sw.key ? 'ring-2 ring-[#1E3A63] ring-offset-1' : 'border-[#BAC8D9]'
                }`}
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-ink">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs font-medium bg-[#F6F8FB] border border-porcelain rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#1E3A63]"
          >
            <option value="featured">Curated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="wholesale">Best Wholesale Tier</option>
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-porcelain rounded-2xl">
          <p className="font-marble text-2xl font-bold text-cobalt">
            No matching pieces in the archive
          </p>
          <button
            onClick={onResetFilters}
            className="mt-4 px-5 py-2 rounded-full bg-cobalt text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              currency={currency}
              onOpen={() => onOpenProduct(p)}
              onQuickAdd={(color) => onQuickAdd(p, { color, qty: 1 })}
            />
          ))}
        </div>
      )}
    </main>
  );
});

export default CatalogSection;