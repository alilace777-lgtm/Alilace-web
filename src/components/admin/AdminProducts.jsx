import React, { useState } from 'react';
import { Plus, Edit3, Trash2 } from '../common/Icons.jsx';
import { CATEGORIES, UNIT_OPTIONS } from '../../data/constants.js';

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

export default function AdminProducts({ products, settings, productService }) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formErr, setFormErr] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormErr('');

    if (!file.type.startsWith('image/')) {
      setFormErr('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormErr('Image is too large. Please pick a file under 10 MB.');
      return;
    }

    setUploadingImg(true);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.8);
      setEditing((prev) => (prev ? { ...prev, imageUrl: dataUrl } : prev));
    } catch (err) {
      setFormErr(err.message || 'Could not process image.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setFormErr('');
    if (!editing.sku?.trim()) {
      setFormErr('SKU is required.');
      return;
    }
    if (!editing.name?.trim()) {
      setFormErr('Product name is required.');
      return;
    }
    try {
      const payload = {
        ...editing,
        imageUrl: (editing.imageUrl || '').trim(),
      };
      if (payload.id) productService.update(payload);
      else productService.create(payload);
      setEditing(null);
    } catch (err) {
      setFormErr(err.message);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-marble text-3xl font-bold text-cobalt">Products CRUD</h1>
          <p className="text-sm text-slate-ink">
            Manage archive SKUs, pricing, photos, new arrivals carousel flags, and stock.
          </p>
        </div>
        <button
          onClick={() => {
            setFormErr('');
            setEditing({
              sku: '',
              name: '',
              category: 'Lace',
              price: 140,
              unit: 'Yard',
              stock: 100,
              imageUrl: '',
              description: '',
              featured: false,
              isNewArrival: true,
              arrivalTag: 'New Arrival',
            });
          }}
          className="px-4 py-2.5 rounded-xl bg-cobalt text-white text-xs font-semibold flex items-center gap-2 hover:bg-cobalt-royal"
        >
          <Plus className="w-4 h-4 text-[#C9B693]" /> Add Archive Piece
        </button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by SKU, name, or category..."
        className="w-full max-w-sm px-3.5 py-2 text-sm bg-white border border-porcelain rounded-xl"
      />

      <div className="bg-white border border-porcelain rounded-2xl overflow-x-auto shadow-sm">
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead className="bg-porcelain text-cobalt uppercase tracking-wider text-[10px] border-b border-porcelain">
            <tr>
              <th className="p-3">SKU</th>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4ECF4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-ink">
                  No products match your search.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F6F8FB]">
                  <td className="p-3 font-mono font-bold text-royal">{p.sku}</td>
                  <td className="p-3 font-semibold text-cobalt">
                    <div className="flex items-center gap-2.5">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-8 h-8 rounded-lg object-cover border border-porcelain shrink-0"
                        />
                      ) : null}
                      <div>
                        <span>{p.name}</span>
                        {p.isNewArrival && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-porcelain text-royal text-[9px] font-bold">
                            NEW
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-slate-ink">{p.category}</td>
                  <td className="p-3 font-semibold text-cobalt">
                    {settings.currency} {p.price} / {p.unit}
                  </td>
                  <td className="p-3">
                    <span className={`font-bold ${p.stock <= 40 ? 'text-amber-700' : 'text-royal'}`}>
                      {p.stock}
                    </span>
                    <button
                      onClick={() => productService.restock(p.id, 10)}
                      className="ml-2 px-1.5 py-0.5 rounded bg-porcelain hover:bg-[#1E3A63] hover:text-white text-[10px] font-bold"
                    >
                      +10
                    </button>
                    <button
                      onClick={() => productService.restock(p.id, 25)}
                      className="ml-1 px-1.5 py-0.5 rounded bg-porcelain hover:bg-[#1E3A63] hover:text-white text-[10px] font-bold"
                    >
                      +25
                    </button>
                  </td>
                  <td className="p-3 text-right space-x-1">
                    <button
                      onClick={() => {
                        setFormErr('');
                        setEditing({ ...p, imageUrl: p.imageUrl || '' });
                      }}
                      aria-label={`Edit ${p.sku}`}
                      className="p-1.5 rounded-lg hover:bg-porcelain text-cobalt"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Delete ${p.sku}`}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#0D1A2E]/55 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-marble-soft border border-porcelain rounded-2xl max-w-md w-full p-6 space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-marble text-2xl font-bold text-cobalt">
              {editing.id ? 'Edit Piece' : 'Add Archive Piece'}
            </h2>
            {formErr && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {formErr}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">SKU</label>
                <input
                  value={editing.sku}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-semibold mb-1">Product Name</label>
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                required
                className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
              />
            </div>

            <div className="text-xs space-y-2">
              <label className="block font-semibold">
                Product Photo <span className="font-normal text-slate-ink">(Upload from computer)</span>
              </label>
              <div className="flex items-center gap-2">
                <label className="px-3.5 py-2 rounded-lg bg-white border border-porcelain hover:border-[#1E3A63] text-cobalt font-semibold cursor-pointer transition inline-flex items-center gap-2">
                  <span>{uploadingImg ? 'Processing...' : 'Choose Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploadingImg}
                    className="hidden"
                  />
                </label>
                {editing.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, imageUrl: '' })}
                    className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold hover:bg-red-100 transition"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              {editing.imageUrl && (
                <div className="rounded-lg overflow-hidden border border-porcelain h-32 bg-white">
                  <img
                    src={editing.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <p className="text-[11px] text-slate-ink">
                Automatically resized &amp; saved for fast storefront loading.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Price</label>
                <input
                  type="number"
                  min="1"
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Unit</label>
                <select
                  value={editing.unit}
                  onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
                >
                  {UNIT_OPTIONS.filter((u) => u !== 'All').map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Stock</label>
                <input
                  type="number"
                  min="0"
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
                />
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-cobalt pt-1">
              <input
                type="checkbox"
                checked={Boolean(editing.isNewArrival)}
                onChange={(e) => setEditing({ ...editing, isNewArrival: e.target.checked })}
                className="accent-[#132540]"
              />
              Feature in Revolving New Arrivals Carousel
            </label>
            {editing.isNewArrival && (
              <div className="text-xs">
                <label className="block font-semibold mb-1">Carousel Badge Label</label>
                <input
                  maxLength={28}
                  value={editing.arrivalTag || ''}
                  onChange={(e) => setEditing({ ...editing, arrivalTag: e.target.value })}
                  placeholder="New Arrival"
                  className="w-full px-3 py-2 bg-white border border-porcelain rounded-lg"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg bg-white border border-porcelain text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingImg}
                className="px-4 py-2 rounded-lg bg-cobalt text-white text-xs font-semibold disabled:opacity-50"
              >
                Save Piece
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#0D1A2E]/55 flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-marble-soft border border-porcelain rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-marble text-2xl font-bold text-cobalt">Confirm Deletion</h3>
            <p className="text-xs text-slate-ink">
              Remove{' '}
              <span className="font-bold text-cobalt">
                {deleteTarget.name} ({deleteTarget.sku})
              </span>{' '}
              from the archive?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg bg-white border border-porcelain text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  productService.remove(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}