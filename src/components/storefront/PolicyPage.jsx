import React from 'react';

const POLICIES = {
  shipping: {
    eyebrow: 'Delivery Info',
    title: 'Shipping & Delivery',
    sections: [
      {
        heading: 'Dispatch & Delivery Times',
        body: 'Orders placed before 2:00 PM PKT are cut and dispatched the same working day from Lahore. Delivery takes 1–2 business days within Lahore and 3–5 business days nationwide across Pakistan.',
      },
      {
        heading: 'Cash on Delivery (COD) & Shipping Charges',
        body: 'Cash on Delivery is available nationwide. A flat delivery fee of PKR 250 applies to orders below PKR 5,000. Orders of PKR 5,000 or more qualify for free standard shipping.',
      },
      {
        heading: 'Tracking Your Parcel',
        body: 'Once your order is confirmed, use the Track Order page with your Order Number (e.g. AL-8405) and phone number to check live dispatch status anytime.',
      },
    ],
  },
  returns: {
    eyebrow: 'Store Policy',
    title: 'Returns & Exchanges',
    sections: [
      {
        heading: 'Cut-to-Order Trims & Laces',
        body: 'Because laces and borders are freshly cut from the roll to your exact yardage, change-of-mind returns are not accepted on cut yardage. Full unopened rolls may be exchanged within 7 days.',
      },
      {
        heading: 'Damaged or Incorrect Items',
        body: 'If you receive the wrong design, color, or a damaged piece, contact us within 48 hours of delivery with a clear photo and your Order Number. We will send a replacement or issue a full refund at no extra cost.',
      },
      {
        heading: 'Color Accuracy Note',
        body: 'We photograph trims under natural daylight, though slight shade variations can occur between phone screens and dye lots.',
      },
    ],
  },
  faq: {
    eyebrow: 'Help Center',
    title: 'Frequently Asked Questions',
    sections: [
      {
        heading: 'Do I need an account to order?',
        body: 'No. Guest Checkout is always open for fast Cash-on-Delivery orders. Creating an account lets you save your delivery address, view order history, and sync your wishlist.',
      },
      {
        heading: 'How much lace do I need for a shirt or dupatta?',
        body: 'Use our built-in Yardage Tool in the header to calculate exact yardage for shirts, dupattas, lehengas, and bridal borders automatically.',
      },
      {
        heading: 'Do you offer wholesale / bulk pricing?',
        body: 'Yes. Many designs include automatic wholesale tier discounts when you order in larger quantities or full rolls.',
      },
    ],
  },
};

export default function PolicyPage({ type = 'shipping', onNavigate }) {
  const policy = POLICIES[type] || POLICIES.shipping;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2C2119] py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => onNavigate && onNavigate('#/')}
          className="text-xs text-[#8B6F4E] font-medium hover:underline mb-6 inline-block"
        >
          ← Back to Storefront
        </button>

        <div className="bg-white border border-[#E6DAC8] rounded-2xl shadow-sm p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8B6F4E] font-medium">
            {policy.eyebrow}
          </p>
          <h1 className="text-3xl font-serif mt-2 mb-6">{policy.title}</h1>

          <div className="flex flex-wrap gap-2 mb-8 border-b border-[#EEE5D8] pb-4">
            {[
              { id: 'shipping', label: 'Shipping & Delivery', route: '#/shipping' },
              { id: 'returns', label: 'Returns & Exchanges', route: '#/returns' },
              { id: 'faq', label: 'FAQ', route: '#/faq' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate && onNavigate(item.route)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  type === item.id
                    ? 'bg-[#2C2119] text-[#FAF7F2] border-[#2C2119]'
                    : 'bg-[#FAF7F2] text-[#6B5B4B] border-[#DFD2BC] hover:border-[#8B6F4E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {policy.sections.map((section) => (
              <div key={section.heading}>
                <h2 className="text-base font-semibold text-[#2C2119]">
                  {section.heading}
                </h2>
                <p className="text-sm text-[#5C4A38] leading-relaxed mt-1.5">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}