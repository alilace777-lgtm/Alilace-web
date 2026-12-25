import React from 'react';
import { CheckCircle2, AlertTriangle } from './Icons.jsx';

export default function Toast({ toast }) {
  if (!toast) return null;

  const isWarn = toast.type === 'warn';

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[120] animate-fade-up"
      role="status"
      aria-live="polite"
    >
      <div className="bg-cobalt text-white px-5 py-2.5 rounded-full shadow-2xl border border-[#9B8663]/50 flex items-center gap-2 text-sm font-medium">
        {isWarn ? (
          <AlertTriangle className="w-4 h-4 text-amber-300" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#C9B693]" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}