import React from 'react';
import { Shield, FileCode2, Copy, Activity } from '../common/Icons.jsx';
import { copyTextSafely } from '../../utils/clipboard.js';

const CADDY_HEADERS_SNIPPET = `header {
  Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
  X-Content-Type-Options "nosniff"
  X-Frame-Options "DENY"
  Referrer-Policy "strict-origin-when-cross-origin"
  Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Content-Security-Policy "default-src 'self'; img-src 'self' https://images.pexels.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self';"
}`;

const CHECKLIST_ITEMS = [
  {
    name: 'Zero Prototype Pollution & Schema Checks',
    status: 'Active',
    tone: 'emerald',
    note: 'stripDangerousKeys() removes __proto__, constructor & prototype keys on every JSON load.',
  },
  {
    name: 'Strict Image & URL Origin Allowlist',
    status: 'Active',
    tone: 'emerald',
    note: 'Only HTTPS images from images.pexels.com render; WhatsApp links use encodeURIComponent().',
  },
  {
    name: 'CSRF Token Rotation & Mutation Guards',
    status: 'Simulated',
    tone: 'emerald',
    note: 'Cryptographic X-CSRF-Token issued via crypto.getRandomValues() and checked on every admin write.',
  },
  {
    name: 'Anti-Spam Checkout Throttle',
    status: 'Active',
    tone: 'emerald',
    note: 'Limits rapid repeated submissions to max 3 orders per 60s client-side (pair with IP rate limit server-side).',
  },
  {
    name: 'Exponential Lockout & Constant-Time Compare',
    status: 'Simulated',
    tone: 'emerald',
    note: 'Failed logins trigger 30s -> 60s -> 120s backoff lockouts with safeEqual() mock comparison.',
  },
  {
    name: 'Authoritative Price Recalculation',
    status: 'Ready for DB',
    tone: 'emerald',
    note: 'orderService ignores client prices and recalculates unit prices, wholesale tiers & delivery.',
  },
  {
    name: 'Server Auth (Argon2id/bcrypt + HttpOnly Cookie)',
    status: 'Needs Backend',
    tone: 'amber',
    note: 'Must replace DEMO_PROTOTYPE_AUTH when wiring Node/Express + PostgreSQL or SQLite.',
  },
  {
    name: 'Parameterized SQL Queries',
    status: 'Pending DB',
    tone: 'amber',
    note: 'Always use prepared statements (pg / better-sqlite3 / Prisma) — never concatenate SQL strings.',
  },
];

export default function AdminSecurityChecklist({ auditEvents, session, showToast }) {
  const handleCopyHeaders = async () => {
    const ok = await copyTextSafely(CADDY_HEADERS_SNIPPET);
    if (ok) showToast('Security header blueprint copied');
    else showToast('Copy manually from the code block', 'warn');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-marble text-3xl font-bold text-cobalt">Security &amp; Audit Console</h1>
        <p className="text-sm text-slate-ink">
          Honest security posture: active frontend defenses + required backend &amp; server controls before launch.
        </p>
      </div>

      <div className="bg-white border border-porcelain rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-cobalt font-semibold">
          <Shield className="w-4 h-4 text-royal" />
          <span>
            Active Session CSRF Prefix:{' '}
            <span className="font-mono text-royal">{session.csrfToken.slice(0, 10)}...</span>
          </span>
        </div>
        <span className="text-slate-ink">All passwords &amp; auth secrets remain redacted in logs</span>
      </div>

      <div className="bg-white border border-porcelain rounded-2xl divide-y divide-[#E4ECF4] shadow-sm">
        {CHECKLIST_ITEMS.map((item) => (
          <div
            key={item.name}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <h3 className="text-sm font-bold text-cobalt">{item.name}</h3>
              <p className="text-xs text-slate-ink mt-0.5">{item.note}</p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap self-start sm:self-center ${
                item.tone === 'emerald'
                  ? 'bg-[#EBF3F9] text-royal border border-[#BAC8D9]'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-cobalt text-[#DDE6F1] rounded-2xl p-5 border border-[#9B8663]/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9B693] flex items-center gap-2">
            <FileCode2 className="w-4 h-4" /> Production HTTP Security Headers (Caddy Blueprint)
          </h3>
          <button
            onClick={handleCopyHeaders}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Blueprint
          </button>
        </div>
        <pre className="text-[11px] font-mono text-[#CBD8E8] bg-black/25 p-3.5 rounded-xl overflow-x-auto leading-relaxed">
          {CADDY_HEADERS_SNIPPET}
        </pre>
      </div>

      <div className="bg-white border border-porcelain rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="font-marble text-xl font-bold text-cobalt flex items-center gap-2">
          <Activity className="w-4 h-4 text-royal" /> Recent Security Audit Events
        </h3>
        <div className="divide-y divide-[#E4ECF4] max-h-56 overflow-y-auto">
          {auditEvents.map((ev) => (
            <div key={ev.id} className="py-2 flex items-start justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    ev.severity === 'danger'
                      ? 'bg-red-600'
                      : ev.severity === 'warn'
                      ? 'bg-amber-500'
                      : 'bg-royal'
                  }`}
                />
                <span className="text-cobalt truncate">{ev.event}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-ink shrink-0">{ev.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}