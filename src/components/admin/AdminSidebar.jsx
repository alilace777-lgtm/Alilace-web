import React from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  ShieldCheck,
  Terminal,
  Clock,
  ExternalLink,
  LogOut,
} from '../common/Icons.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products CRUD', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'security', label: 'Security & Audit', icon: ShieldCheck },
  { id: 'api', label: 'Dev API Inspector', icon: Terminal, badge: 'DEV' },
];

export default function AdminSidebar({
  storeName,
  activeTab,
  onSelectTab,
  remainingSec,
  onRenewSession,
  onViewStorefront,
  onSignOut,
}) {
  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');
  const lowSession = remainingSec <= 120;

  return (
    <aside className="lg:w-64 bg-cobalt text-[#DDE6F1] flex flex-col shrink-0 border-r border-[#9B8663]/40">
      <div className="p-5 border-b border-white/10">
        <div className="font-marble text-2xl font-bold text-white tracking-wider">{storeName}</div>
        <div className="text-[10px] uppercase tracking-[0.22em] text-[#C9B693] font-semibold mt-0.5">
          Admin Workspace
        </div>
      </div>

      <nav className="p-3 lg:space-y-1 flex-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => onSelectTab(id)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              activeTab === id
                ? 'bg-[#1E3A63] text-white border border-[#9B8663]/50 shadow-sm'
                : 'text-[#BAC8D9] hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" /> {label}
            </span>
            {badge && (
              <span className="ml-2 px-1.5 py-0.5 text-[9px] rounded bg-red-600 text-white font-bold">
                {badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 text-xs">
        <div
          className={`rounded-xl p-3 border space-y-1.5 ${
            lowSession ? 'bg-amber-900/40 border-amber-400/50' : 'bg-white/5 border-white/10'
          }`}
        >
          <div className="flex items-center justify-between text-[#CBD8E8]">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#C9B693]" /> Session
            </span>
            <span className="font-mono font-bold text-white">
              {mins}:{secs}
            </span>
          </div>
          <button
            onClick={onRenewSession}
            className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[#C9B693] transition"
          >
            Renew &amp; Rotate Token
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onViewStorefront}
            className="py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold flex items-center justify-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Store
          </button>
          <button
            onClick={onSignOut}
            className="py-2 rounded-lg bg-red-900/55 hover:bg-red-800/75 text-[11px] font-semibold flex items-center justify-center gap-1 text-red-100"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}