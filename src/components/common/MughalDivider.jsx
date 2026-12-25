import React from 'react';
import { Gem } from './Icons.jsx';

export default function MughalDivider({ label }) {
  return (
    <div className="flex items-center justify-center gap-4 my-2">
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[#9B8663]/60" />
      <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] font-semibold text-antique">
        <Gem className="w-3 h-3" />
        {label}
        <Gem className="w-3 h-3" />
      </span>
      <span className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[#9B8663]/60" />
    </div>
  );
}