import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Lock,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
} from '../common/Icons.jsx';
import { validateEmail } from '../../utils/security.js';

const MAX_FAILED_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 30000;

export default function AdminLoginPage({ settings, onLogin, onSuccess, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTier, setLockoutTier] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (!lockedUntil) return;
    const tick = () => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(0);
        setCountdown(0);
        setFailedAttempts(0);
      } else {
        setCountdown(remaining);
      }
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => {
      clearInterval(timer);
    };
  }, [lockedUntil]);

  const isLocked = countdown > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked || loading) return;

    const cleanEmail = validateEmail(email);
    if (!cleanEmail) {
      setError('Please enter a valid admin email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setLoading(true);
    const res = await onLogin(cleanEmail, password);
    setLoading(false);

    if (res.ok) {
      onSuccess();
    } else {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        const nextTier = Math.min(lockoutTier + 1, 3);
        const lockMs = BASE_LOCKOUT_MS * Math.pow(2, nextTier - 1);
        setLockoutTier(nextTier);
        setLockedUntil(Date.now() + lockMs);
        setError(`Too many failed attempts. Locked for ${Math.round(lockMs / 1000)} seconds.`);
      } else {
        setError(
          `${res.error || 'Invalid admin credentials.'} (${
            MAX_FAILED_ATTEMPTS - nextFails
          } attempts remaining)`
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-cobalt flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute -top-28 -right-28 w-[28rem] h-[28rem] rounded-full border border-[#DDE6F1]" />
        <div className="absolute -bottom-32 -left-24 w-[32rem] h-[32rem] rounded-full border border-[#9B8663]" />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-[#DDE6F1] to-transparent" />
      </div>

      <div className="w-full max-w-md relative z-10 space-y-4 animate-fade-up">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#CBD8E8] hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Storefront
        </button>

        <div className="bg-marble-soft border border-[#9B8663]/50 rounded-2xl shadow-2xl overflow-hidden porcelain-frame">
          <div className="px-7 pt-8 pb-6 text-center border-b border-porcelain bg-[#EBF0F6]/45">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-cobalt text-[#DDE6F1] flex items-center justify-center border border-[#9B8663]/60 shadow-inner">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-marble text-3xl font-bold text-cobalt tracking-wider">
              {settings.storeName}
            </h1>
            <p className="text-[10px] uppercase tracking-[0.26em] text-antique font-semibold mt-1">
              Administrator Vault
            </p>
          </div>

          <div className="p-7 space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-cobalt mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLocked || loading}
                  placeholder="Enter admin email"
                  autoComplete="username"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-porcelain rounded-xl focus:outline-none focus:border-[#1E3A63] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-cobalt mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLocked || loading}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-porcelain rounded-xl focus:outline-none focus:border-[#1E3A63] disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-ink hover:text-cobalt"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLocked || loading}
                className="w-full py-3 rounded-xl bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-royal transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
              >
                {loading && <RefreshCw className="w-4 h-4 animate-spin text-[#CBD8E8]" />}
                {isLocked
                  ? `Locked — Retry in ${countdown}s`
                  : loading
                  ? 'Verifying...'
                  : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}