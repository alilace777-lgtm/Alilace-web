export const ALLOWED_IMAGE_ORIGINS = ['https://images.pexels.com'];

export const CATEGORIES = [
  'All',
  'Lace',
  'Gota',
  'Tilla',
  'Crochet',
  'Net',
  'Motif',
  'Tassel',
  'Button',
];

export const UNIT_OPTIONS = [
  'All',
  'Yard',
  'Meter',
  'Piece',
  'Pack',
  'Dozen',
];

export const COLOR_FILTER_SWATCHES = [
  { key: 'Cobalt', hex: '#1E3A63' },
  { key: 'Porcelain', hex: '#4D719E' },
  { key: 'Mar Mar', hex: '#EFF3F8' },
  { key: 'Silver', hex: '#9EABB8' },
  { key: 'Gilt', hex: '#9B8663' },
];

export const YARDAGE_PRESETS = [
  { id: 'shirt', label: 'Shirt / Kameez (Daman, Sleeves, Neck)', yards: 4.5 },
  { id: 'trouser', label: 'Shalwar / Trouser Hem', yards: 1.5 },
  { id: 'dupatta', label: 'Dupatta (4-Sided Border)', yards: 9.0 },
  { id: 'full-suit', label: 'Full 3-Piece Suit (All Borders)', yards: 14.5 },
  { id: 'lehenga', label: 'Lehenga / Sharara Flare', yards: 10.0 },
];

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export const PAKISTAN_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Other',
];

export const STORAGE_KEYS = {
  products: 'ali_lace_v3_products',
  orders: 'ali_lace_v3_orders',
  settings: 'ali_lace_v3_settings',
  cart: 'ali_lace_v3_cart',
  session: 'ali_lace_v3_admin_session',
  audit: 'ali_lace_v3_security_audit',
};

export const DEMO_PROTOTYPE_AUTH = {
  mockEmail: 'admin@alilace.demo',
  mockPasswordPlainForSeedOnly: 'DemoPreview!2026',
  sessionDurationMs: 15 * 60 * 1000,
  maxFailedAttempts: 5,
  baseLockoutMs: 30 * 1000,
};