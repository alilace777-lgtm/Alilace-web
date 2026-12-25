import React, { useState } from 'react';
import { apiClient } from '../../services/apiClient.js';

export default function CustomerLoginPage({
  onLoginSuccess,
  onNavigate,
  guestWishlistIds = [],
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiClient.post('/customer/login', {
        email: email.trim(),
        password,
        wishlistIds: guestWishlistIds,
      });
      if (onLoginSuccess) onLoginSuccess(data.customer, data.wishlistIds || []);
      if (onNavigate) onNavigate('#/account');
    } catch (err) {
      setError(err.message || 'Could not sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2119] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#E6DAC8] rounded-2xl shadow-sm p-8">
        <div className="text-center mb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B6F4E] font-medium">
            Ali Lace · Sang-e-Mar Mar
          </p>
          <h1 className="text-2xl font-serif mt-2">Customer Sign In</h1>
          <p className="text-sm text-[#6B5B4B] mt-1">
            View your orders, saved trims, and fast checkout address.
          </p>
        </div>

        {guestWishlistIds.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-[#F5EFE6] border border-[#DFD2BC] text-xs text-[#5C4A38]">
            You have <strong>{guestWishlistIds.length}</strong> saved trim
            {guestWishlistIds.length > 1 ? 's' : ''}. Signing in will merge them into your account automatically.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#2C2119] text-[#FAF7F2] font-medium hover:bg-[#3F3025] transition disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#EEE5D8] text-center space-y-2 text-sm">
          <p className="text-[#6B5B4B]">
            New to Ali Lace?{' '}
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('#/signup')}
              className="text-[#8B6F4E] font-medium hover:underline"
            >
              Create an account
            </button>
          </p>
          <p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('#/')}
              className="text-xs text-[#8B6F4E] hover:underline"
            >
              ← Continue shopping as a Guest (COD available)
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}