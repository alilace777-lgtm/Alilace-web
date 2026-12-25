import React, { useState } from 'react';
import { apiClient } from '../../services/apiClient.js';

export default function CustomerSignupPage({
  onSignupSuccess,
  onNavigate,
  guestWishlistIds = [],
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Lahore',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiClient.post('/customer/signup', {
        ...form,
        email: form.email.trim(),
        wishlistIds: guestWishlistIds,
      });
      if (onSignupSuccess) onSignupSuccess(data.customer, data.wishlistIds || []);
      if (onNavigate) onNavigate('#/account');
    } catch (err) {
      setError(err.message || 'Could not create account.');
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
          <h1 className="text-2xl font-serif mt-2">Create Customer Account</h1>
          <p className="text-sm text-[#6B5B4B] mt-1">
            Save your delivery details and track every lace order.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Ayesha Khan"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="ayesha@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="Lahore"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Delivery Address</label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              placeholder="House / Street / Block"
              className="w-full px-3.5 py-2 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6] focus:outline-none focus:ring-2 focus:ring-[#8B6F4E]/40"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#2C2119] text-[#FAF7F2] font-medium hover:bg-[#3F3025] transition disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#EEE5D8] text-center space-y-2 text-sm">
          <p className="text-[#6B5B4B]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('#/login')}
              className="text-[#8B6F4E] font-medium hover:underline"
            >
              Sign In
            </button>
          </p>
          <p>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('#/')}
              className="text-xs text-[#8B6F4E] hover:underline"
            >
              ← Back to Storefront
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}