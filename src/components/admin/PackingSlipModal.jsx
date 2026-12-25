import React from 'react';

export default function PackingSlipModal({ order, settings = {}, onClose }) {
  if (!order) return null;

  const currency = settings.currency || 'PKR';
  const orderNum = order.order_number || order.orderNumber || order.id;
  const customerName = order.customer_name || order.customerName || 'Customer';
  const customerPhone = order.customer_phone || order.customerPhone || order.phone || '—';
  const city = order.city || '—';
  const address = order.address || '—';
  const paymentMethod = order.payment_method || order.paymentMethod || 'COD';
  const items = order.items || [];
  const total = order.total_pkr ?? order.totalPkr ?? order.total ?? 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 print:bg-white print:p-0">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8 print:shadow-none print:rounded-none print:max-w-none">
        <div className="flex justify-between items-start border-b border-gray-200 pb-4 mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-wide text-[#132540]">
              {settings.storeName || 'ALI LACE'}
            </h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest">
              Packing Slip · Sang-e-Mar Mar
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold">{orderNum}</p>
            <p className="text-xs text-gray-500">
              {new Date(order.created_at || order.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="mb-5 text-sm space-y-1">
          <p className="text-xs uppercase font-semibold text-gray-500">Ship To</p>
          <p className="font-semibold">{customerName}</p>
          <p>{customerPhone}</p>
          <p>{address}</p>
          <p className="font-medium">{city}</p>
        </div>

        <table className="w-full text-sm border-collapse mb-5">
          <thead>
            <tr className="border-y border-gray-200 text-left text-xs uppercase text-gray-500">
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const lineAmount =
                item.line_total_pkr ?? item.lineTotalPkr ?? item.lineTotal ?? 0;
              return (
                <tr key={item.id || idx} className="border-b border-gray-100">
                  <td className="py-2">
                    <div className="font-medium">{item.product_name || item.name}</div>
                    {item.sku && <div className="text-xs text-gray-500">{item.sku}</div>}
                  </td>
                  <td className="py-2 text-right">
                    {item.yards ?? item.qty} {item.unit || 'yd'}
                  </td>
                  <td className="py-2 text-right">
                    {currency} {Number(lineAmount).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex justify-between items-center text-sm font-bold border-t border-gray-200 pt-3 mb-6">
          <span>Total ({paymentMethod})</span>
          <span>
            {currency} {Number(total).toLocaleString()}
          </span>
        </div>

        <p className="text-xs text-center text-gray-400 mb-6">
          Thank you for shopping with {settings.storeName || 'Ali Lace'}!
        </p>

        <div className="flex justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-[#132540] text-white text-sm font-medium hover:bg-[#1E3A63]"
          >
            Print Slip
          </button>
        </div>
      </div>
    </div>
  );
}