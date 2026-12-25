import React, { useState, useEffect } from 'react';
import { LOOKBOOK_EDITORIAL } from '../../data/lookbook.js';

function compressImageFile(file, maxWidth = 900, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const DEFAULT_HERO_IMAGE =
  'https://images.pexels.com/photos/22064228/pexels-photo-22064228.jpeg?auto=compress&cs=tinysrgb&w=900';

export default function AdminSettings({ settings, settingsService }) {
  const [draft, setDraft] = useState({
    ...settings,
    heroImageUrl: settings.heroImageUrl || '',
    heroLabel: settings.heroLabel || 'Featured Muse',
    heroTitle: settings.heroTitle || 'Royal Cobalt Kurta in Scallop Lace',
    lookbookItems:
      Array.isArray(settings.lookbookItems) && settings.lookbookItems.length > 0
        ? settings.lookbookItems
        : LOOKBOOK_EDITORIAL,
  });
  const [err, setErr] = useState('');
  const [uploadingKey, setUploadingKey] = useState('');

  useEffect(() => {
    setDraft({
      ...settings,
      heroImageUrl: settings.heroImageUrl || '',
      heroLabel: settings.heroLabel || 'Featured Muse',
      heroTitle: settings.heroTitle || 'Royal Cobalt Kurta in Scallop Lace',
      lookbookItems:
        Array.isArray(settings.lookbookItems) && settings.lookbookItems.length > 0
          ? settings.lookbookItems
          : LOOKBOOK_EDITORIAL,
    });
  }, [settings]);

  const handleHeroPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    if (!file.type.startsWith('image/')) {
      setErr('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploadingKey('hero');
    try {
      const dataUrl = await compressImageFile(file, 900, 0.8);
      setDraft((prev) => ({ ...prev, heroImageUrl: dataUrl }));
    } catch (error) {
      setErr(error.message || 'Could not process hero image.');
    } finally {
      setUploadingKey('');
      e.target.value = '';
    }
  };

  const handleLookPhotoUpload = async (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    if (!file.type.startsWith('image/')) {
      setErr('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploadingKey(`look-${idx}`);
    try {
      const dataUrl = await compressImageFile(file, 800, 0.78);
      setDraft((prev) => {
        const next = [...(prev.lookbookItems || LOOKBOOK_EDITORIAL)];
        next[idx] = { ...next[idx], imageUrl: dataUrl };
        return { ...prev, lookbookItems: next };
      });
    } catch (error) {
      setErr(error.message || 'Could not process lookbook image.');
    } finally {
      setUploadingKey('');
      e.target.value = '';
    }
  };

  const updateLookField = (idx, field, value) => {
    setDraft((prev) => {
      const next = [...(prev.lookbookItems || LOOKBOOK_EDITORIAL)];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, lookbookItems: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErr('');
    try {
      settingsService.save(draft);
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl">
      <div>
        <h1 className="font-marble text-3xl font-bold text-cobalt">Site Settings</h1>
        <p className="text-sm text-slate-ink">
          Changes save immediately and update the live storefront header, hero photo, lookbook,
          cart rules, and footer.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {err && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {err}
          </div>
        )}

        {/* Store Details */}
        <div className="bg-white border border-porcelain rounded-2xl p-6 space-y-4 shadow-sm">
          <h2 className="font-marble text-xl font-bold text-cobalt">Store &amp; Delivery</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-cobalt mb-1">Store Name</label>
              <input
                maxLength={40}
                required
                value={draft.storeName}
                onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-cobalt mb-1">Currency Symbol</label>
              <input
                maxLength={8}
                required
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-cobalt mb-1">Tagline</label>
            <input
              maxLength={120}
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
            />
          </div>

          <div>
            <label className="block font-semibold text-cobalt mb-1">Top Announcement Banner</label>
            <textarea
              maxLength={180}
              rows={2}
              value={draft.announcement}
              onChange={(e) => setDraft({ ...draft, announcement: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-cobalt mb-1">Free Delivery Threshold</label>
              <input
                type="number"
                min="0"
                required
                value={draft.freeDeliveryThreshold}
                onChange={(e) => setDraft({ ...draft, freeDeliveryThreshold: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-cobalt mb-1">Standard Delivery Fee</label>
              <input
                type="number"
                min="0"
                required
                value={draft.standardDeliveryFee}
                onChange={(e) => setDraft({ ...draft, standardDeliveryFee: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-cobalt mb-1">WhatsApp Digits</label>
              <input
                required
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg font-mono"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-cobalt mb-1">Contact Email</label>
              <input
                type="email"
                required
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-cobalt mb-1">Showroom Address</label>
              <input
                maxLength={220}
                value={draft.contactAddress}
                onChange={(e) => setDraft({ ...draft, contactAddress: e.target.value })}
                className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Hero / Front-Page Photo */}
        <div className="bg-white border border-porcelain rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <h2 className="font-marble text-xl font-bold text-cobalt">
              Front Page Hero Photo
            </h2>
            <p className="text-[11px] text-slate-ink mt-0.5">
              Replace the arched model photo and caption shown on the homepage.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-32 h-40 rounded-t-[64px] rounded-b-xl overflow-hidden border border-porcelain bg-[#F6F8FB] shrink-0">
              <img
                src={draft.heroImageUrl || DEFAULT_HERO_IMAGE}
                alt="Hero preview"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 rounded-lg bg-porcelain hover:bg-[#1E3A63] hover:text-white text-cobalt font-semibold cursor-pointer transition">
                  {uploadingKey === 'hero' ? 'Processing...' : 'Upload Hero Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleHeroPhotoUpload}
                    disabled={Boolean(uploadingKey)}
                    className="hidden"
                  />
                </label>
                {draft.heroImageUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, heroImageUrl: '' }))}
                    className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold hover:bg-red-100 transition"
                  >
                    Reset to Default
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-cobalt mb-1">Small Label</label>
                  <input
                    maxLength={40}
                    value={draft.heroLabel || ''}
                    onChange={(e) => setDraft({ ...draft, heroLabel: e.target.value })}
                    placeholder="Featured Muse"
                    className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-cobalt mb-1">Caption Title</label>
                  <input
                    maxLength={80}
                    value={draft.heroTitle || ''}
                    onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
                    placeholder="Royal Cobalt Kurta in Scallop Lace"
                    className="w-full px-3 py-2 bg-[#F6F8FB] border border-porcelain rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lookbook Cards */}
        <div className="bg-white border border-porcelain rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <h2 className="font-marble text-xl font-bold text-cobalt">
              Editorial Lookbook Cards
            </h2>
            <p className="text-[11px] text-slate-ink mt-0.5">
              Upload new model photos or edit titles, tags, and notes for each lookbook card.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {(draft.lookbookItems || LOOKBOOK_EDITORIAL).map((look, idx) => (
              <div
                key={look.id || `look-${idx}`}
                className="border border-porcelain rounded-xl p-4 bg-[#F6F8FB] space-y-3"
              >
                <div className="flex gap-3 items-start">
                  <img
                    src={look.imageUrl}
                    alt={look.title}
                    className="w-16 h-20 rounded-t-[32px] rounded-b-lg object-cover object-top border border-porcelain bg-white shrink-0"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <label className="inline-block px-3 py-1.5 rounded-lg bg-white border border-porcelain hover:border-[#1E3A63] text-cobalt font-semibold cursor-pointer transition">
                      {uploadingKey === `look-${idx}` ? 'Processing...' : 'Change Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLookPhotoUpload(idx, e)}
                        disabled={Boolean(uploadingKey)}
                        className="hidden"
                      />
                    </label>
                    <input
                      maxLength={32}
                      value={look.tag || ''}
                      onChange={(e) => updateLookField(idx, 'tag', e.target.value)}
                      placeholder="Badge tag"
                      className="w-full px-2.5 py-1.5 bg-white border border-porcelain rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-cobalt mb-1">Title</label>
                  <input
                    maxLength={60}
                    value={look.title || ''}
                    onChange={(e) => updateLookField(idx, 'title', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-porcelain rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-cobalt mb-1">Subtitle</label>
                  <input
                    maxLength={100}
                    value={look.subtitle || ''}
                    onChange={(e) => updateLookField(idx, 'subtitle', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-porcelain rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-cobalt mb-1">Lace Note</label>
                  <input
                    maxLength={60}
                    value={look.laceNote || ''}
                    onChange={(e) => updateLookField(idx, 'laceNote', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-porcelain rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={Boolean(uploadingKey)}
          className="px-6 py-2.5 rounded-xl bg-cobalt text-white text-xs font-semibold hover:bg-cobalt-royal transition disabled:opacity-50"
        >
          Save All Settings &amp; Media
        </button>
      </form>
    </div>
  );
}