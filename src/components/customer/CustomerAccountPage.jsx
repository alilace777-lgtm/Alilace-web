import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient.js';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  packed: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function CustomerAccountPage({
  customer,
  products = [],
  wishlistIds = [],
  onUpdateCustomer,
  onToggleWishlist,
  onLogout,
  onNavigate,
}) {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [profile, setProfile] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
    city: customer?.city || '',
    address: customer?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setProfile({
      name: customer?.name || '',
      phone: customer?.phone || '',
      city: customer?.city || '',
      address: customer?.address || '',
    });
  }, [customer]);

  useEffect(() => {
    let active = true;
    setLoadingOrders(true);
    apiClient
      .get('/customer/orders')
      .then((data) => {
        if (active) setOrders(data.orders || []);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const data = await apiClient.put('/customer/profile', profile);
      if (onUpdateCustomer) onUpdateCustomer(data.customer);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setMessage(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutClick = async () => {
    try {
      await apiClient.post('/customer/logout');
    } catch {
      // ignore
    }
    if (onLogout) onLogout();
    if (onNavigate) onNavigate('#/');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2119] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8B6F4E]">My Account</p>
            <h1 className="text-2xl font-serif mt-1">
              Welcome back, {customer?.name || 'Valued Customer'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('#/')}
              className="px-4 py-2 rounded-lg border border-[#D9CBB6] text-sm hover:bg-white transition"
            >
              Back to Store
            </button>
            <button
              type="button"
              onClick={handleLogoutClick}
              className="px-4 py-2 rounded-lg bg-[#2C2119] text-[#FAF7F2] text-sm hover:bg-[#3F3025] transition"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-[#E6DAC8] mb-6">
          {[
            { id: 'orders', label: `My Orders (${orders.length})` },
            { id: 'wishlist', label: `Saved Trims (${savedProducts.length})` },
            { id: 'profile', label: 'Address & Profile' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                tab === item.id
                  ? 'border-[#2C2119] text-[#2C2119]'
                  : 'border-transparent text-[#7A6855] hover:text-[#2C2119]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            {loadingOrders ? (
              <p className="text-sm text-[#6B5B4B]">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="bg-white border border-[#E6DAC8] rounded-xl p-8 text-center">
                <p className="text-[#6B5B4B]">You haven't placed any orders yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('#/')}
                  className="mt-4 px-5 py-2 rounded-lg bg-[#2C2119] text-[#FAF7F2] text-sm"
                >
                  Explore Laces
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#E6DAC8] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold">{order.order_number}</span>
                      <span className="text-xs text-[#7A6855] ml-2">
                        {new Date(order.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                        STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-sm text-[#5C4A38] space-y-1">
                    {(order.items || []).map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} × {item.yards} yd
                        </span>
                        <span>PKR {item.line_total_pkr?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#EEE5D8] flex justify-between text-sm font-semibold">
                    <span>Total ({order.payment_method})</span>
                    <span>PKR {order.total_pkr?.toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'wishlist' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedProducts.length === 0 ? (
              <div className="sm:col-span-2 bg-white border border-[#E6DAC8] rounded-xl p-8 text-center">
                <p className="text-[#6B5B4B]">No saved trims yet. Tap the heart on any lace to save it here.</p>
              </div>
            ) : (
              savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-[#E6DAC8] rounded-xl p-4 flex justify-between items-center gap-4"
                >
                  <div>
                    <h3 className="font-medium">{product.name}</h3>
                    <p className="text-xs text-[#7A6855] mt-0.5">{product.category}</p>
                    <p className="text-sm font-semibold mt-1">
                      PKR {(product.pricePerYard ?? product.price)?.toLocaleString()} / yd
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist && onToggleWishlist(product.id)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-[#D9CBB6] text-[#7A6855] hover:bg-red-50 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#E6DAC8] rounded-xl p-6 space-y-4 max-w-xl"
          >
            {message && (
              <div className="p-3 rounded-lg bg-[#F5EFE6] border border-[#DFD2BC] text-sm">
                {message}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D9CBB6]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Delivery Address</label>
              <textarea
                rows={3}
                value={profile.address}
                onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-[#D9CBB6]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#2C2119] text-[#FAF7F2] text-sm font-medium hover:bg-[#3F3025] transition disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}