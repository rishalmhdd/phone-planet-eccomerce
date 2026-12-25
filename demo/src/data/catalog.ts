export type CategoryId =
  | 'all'
  | 'back-covers'
  | 'tempered-glass'
  | 'chargers'
  | 'cables'
  | 'power-banks'
  | 'audio';

export interface Category {
  id: CategoryId;
  label: string;
  countLabel: string;
}

export interface PhoneBrand {
  id: string;
  name: string;
  models: string[];
}

export interface ProductVariant {
  id: string;
  name: string;
  swatch: string;
  sku: string;
  stock: number;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  shortSubtitle: string;
  category: Exclude<CategoryId, 'all'>;
  brandTag: string;
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  hsn: string;
  gstPercent: number;
  badge?: 'Best Seller' | 'New' | 'Value Pack' | 'Fast Dispatch';
  universal?: boolean;
  compatibleModels: string[];
  variants: ProductVariant[];
  specs: { label: string; value: string }[];
  warranty: string;
  description: string;
}

export interface DemoOrder {
  orderId: string;
  placedAt: string;
  customerName: string;
  pincode: string;
  city: string;
  paymentMethod: 'Prepaid (UPI)' | 'Cash on Delivery';
  courier: string;
  awb: string;
  total: number;
  statusStep: number; // 0..4
  itemsSummary: string;
}

export const STORE_INFO = {
  parentName: 'Phone Planet',
  brandName: 'Planet Accessories',
  tagline: 'Precision-fit covers, glass & charging gear from our retail counters to your doorstep.',
  freeShippingThreshold: 499,
  flatShippingFee: 49,
  codFee: 39,
  phoneDisplay: '+91 98XXX XXXXX',
  whatsappNumber: '919800000000',
  email: 'orders@planetaccessories.in',
  gstLabel: 'GST Invoice Included (Sample GSTIN)',
  dispatchCutoff: 'Orders before 4 PM ship same day',
  storeHours: 'Mon–Sun · 10:30 AM to 9:00 PM',
};

export const CATEGORIES: Category[] = [
  { id: 'all', label: 'All Accessories', countLabel: '6' },
  { id: 'back-covers', label: 'Back Covers', countLabel: '3' },
  { id: 'chargers', label: 'Fast Chargers', countLabel: '1' },
  { id: 'cables', label: 'Cables', countLabel: '1' },
  { id: 'audio', label: 'Audio', countLabel: '1' },
];

export const PHONE_BRANDS: PhoneBrand[] = [
  {
    id: 'apple',
    name: 'Apple',
    models: ['iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15', 'iPhone 14', 'iPhone 13'],
  },
  {
    id: 'samsung',
    name: 'Samsung',
    models: ['Galaxy S24 Ultra', 'Galaxy S24', 'Galaxy S23 FE', 'Galaxy A55 5G', 'Galaxy A35 5G', 'Galaxy M35 5G'],
  },
  {
    id: 'oneplus',
    name: 'OnePlus',
    models: ['OnePlus 13', 'OnePlus 12', 'OnePlus 12R', 'OnePlus Nord 4', 'OnePlus Nord CE 4'],
  },
  {
    id: 'xiaomi',
    name: 'Xiaomi / Redmi',
    models: ['Redmi Note 13 Pro+', 'Redmi Note 13 Pro', 'Redmi Note 13', 'Xiaomi 14', 'Redmi 13C 5G'],
  },
  {
    id: 'vivo',
    name: 'Vivo',
    models: ['Vivo V40 Pro', 'Vivo V40', 'Vivo T3 5G', 'Vivo Y200 5G'],
  },
  {
    id: 'realme',
    name: 'Realme',
    models: ['Realme GT 6T', 'Realme 13 Pro+', 'Realme Narzo 70 Pro'],
  },
  {
    id: 'nothing',
    name: 'Nothing',
    models: ['Nothing Phone (2a)', 'Nothing Phone (2)', 'CMF Phone 1'],
  },
];

export const ALL_MODELS = PHONE_BRANDS.flatMap((b) =>
  b.models.map((model) => ({ brandId: b.id, brandName: b.name, model }))
);

export const PRODUCTS: Product[] = [
  {
    id: 'mag-clear-armor',
    name: 'Crystal MagSafe Hybrid Case',
    shortSubtitle: 'Anti-yellowing clear back · 1.5m drop tested',
    category: 'back-covers',
    brandTag: 'Planet Core',
    price: 399,
    mrp: 999,
    rating: 4.8,
    reviewCount: 412,
    hsn: '3926',
    gstPercent: 18,
    badge: 'Best Seller',
    compatibleModels: [
      'iPhone 16 Pro',
      'iPhone 16',
      'iPhone 15 Pro Max',
      'iPhone 15 Pro',
      'iPhone 15',
      'iPhone 14',
      'iPhone 13',
      'Galaxy S24 Ultra',
      'Galaxy S24',
      'OnePlus 12',
      'OnePlus 13',
    ],
    variants: [
      { id: 'clr', name: 'Crystal Clear', swatch: '#E9EEF2', sku: 'PA-CLR-MAG-01', stock: 24, image: '/images/prod-case-clear.jpg' },
      { id: 'slt', name: 'Smoked Tint', swatch: '#5B6673', sku: 'PA-CLR-SMK-01', stock: 9, image: '/images/prod-case-rugged.jpg' },
    ],
    specs: [
      { label: 'Material', value: 'Polycarbonate back + German Bayer TPU bumper' },
      { label: 'Magnetic Ring', value: '38× N52 Neodymium magnets (MagSafe ready)' },
      { label: 'Camera Lip', value: '1.4 mm raised lens guard' },
      { label: 'Thickness', value: '1.8 mm slim profile' },
    ],
    warranty: '6 months anti-yellowing replacement warranty',
    description:
      'Built for buyers who want to show their phone finish without sacrificing corner protection. Reinforced air-cushion bumpers absorb everyday drops while keeping button feedback crisp.',
  },
  {
    id: 'titanium-grip-armor',
    name: 'Slate Armor Textured Case',
    shortSubtitle: 'Micro-grip sides · Chamfered camera ring',
    category: 'back-covers',
    brandTag: 'Planet Core',
    price: 449,
    mrp: 1099,
    rating: 4.7,
    reviewCount: 286,
    hsn: '3926',
    gstPercent: 18,
    badge: 'Fast Dispatch',
    compatibleModels: [
      'Galaxy S24 Ultra',
      'Galaxy S24',
      'Galaxy A55 5G',
      'Galaxy S23 FE',
      'OnePlus 12R',
      'OnePlus Nord 4',
      'Redmi Note 13 Pro+',
      'Redmi Note 13 Pro',
      'iPhone 15 Pro Max',
      'iPhone 15 Pro',
      'Nothing Phone (2a)',
      'Realme GT 6T',
    ],
    variants: [
      { id: 'tit', name: 'Slate Titanium', swatch: '#4B5A68', sku: 'PA-ARM-SLT-02', stock: 18, image: '/images/prod-case-rugged.jpg' },
      { id: 'pet', name: 'Deep Petrol', swatch: '#15505C', sku: 'PA-ARM-PTL-02', stock: 6, image: '/images/prod-case-leather.jpg' },
    ],
    specs: [
      { label: 'Material', value: 'Matte shock-absorbing TPU with ribbed grip edges' },
      { label: 'Drop Rating', value: 'Tested up to 2.0 m onto flat surfaces' },
      { label: 'Finish', value: 'Fingerprint-resistant matte micro-texture' },
      { label: 'Port Cutouts', value: 'CNC-aligned precision cutouts' },
    ],
    warranty: '3 months manufacturing defect replacement',
    description:
      'Designed for heavy daily use and slippery glass phones. Chamfered bezel edges guard triple and quad camera arrays when placed face-up on hard desks.',
  },
  {
    id: 'petrol-vegan-slim',
    name: 'Petrol Vegan Leather Case',
    shortSubtitle: 'Anodized alloy lens frame · Microfiber lining',
    category: 'back-covers',
    brandTag: 'Planet Select',
    price: 599,
    mrp: 1299,
    rating: 4.9,
    reviewCount: 164,
    hsn: '3926',
    gstPercent: 18,
    badge: 'New',
    compatibleModels: [
      'iPhone 16 Pro',
      'iPhone 16',
      'iPhone 15 Pro',
      'iPhone 15',
      'iPhone 14',
      'Galaxy S24',
      'OnePlus 13',
      'Xiaomi 14',
      'Vivo V40 Pro',
      'Vivo V40',
    ],
    variants: [
      { id: 'ptl', name: 'Petrol Teal', swatch: '#1B5A66', sku: 'PA-VGL-PTL-03', stock: 11, image: '/images/prod-case-leather.jpg' },
      { id: 'slt', name: 'Charcoal Slate', swatch: '#2D3742', sku: 'PA-VGL-CHR-03', stock: 14, image: '/images/prod-case-rugged.jpg' },
    ],
    specs: [
      { label: 'Exterior', value: 'Pebble-grain matte vegan leather' },
      { label: 'Interior', value: 'Soft suede microfiber anti-scratch lining' },
      { label: 'Camera Ring', value: 'Anodized aluminum raised frame' },
      { label: 'Buttons', value: 'Tactile independent metal caps' },
    ],
    warranty: '6 months peeling & stitch replacement warranty',
    description:
      'Our cleanest dress-ready cover — pocketable, warm in the hand, and finished with a dark anodized camera frame that resists desk scratches.',
  },
  {
    id: 'gan-65w-dual-c',
    name: '65W GaN Dual USB-C Wall Charger',
    shortSubtitle: 'Compact Indian two-pin · PD 3.0 & PPS fast charge',
    category: 'chargers',
    brandTag: 'Planet Power',
    price: 1299,
    mrp: 2499,
    rating: 4.8,
    reviewCount: 319,
    hsn: '8504',
    gstPercent: 18,
    badge: 'Best Seller',
    universal: true,
    compatibleModels: ALL_MODELS.map((m) => m.model),
    variants: [
      { id: 'wht', name: 'Matte White / Slate', swatch: '#E7EAEE', sku: 'PA-GAN-65W-04', stock: 31, image: '/images/prod-charger-gan.jpg' },
    ],
    specs: [
      { label: 'Output', value: 'Single port 65W max · Dual port 45W + 20W' },
      { label: 'Protocols', value: 'PD 3.0, PPS (Samsung SFC), QC 4+' },
      { label: 'Plug Standard', value: 'BIS-compliant compact Indian 2-pin' },
      { label: 'Safety', value: 'Over-voltage, surge & thermal cutoff' },
    ],
    warranty: '12 months brand replacement warranty',
    description:
      'Smaller than standard laptop bricks and built to handle voltage swings across Indian sockets. Fast-charges iPhones, Galaxy S24 PPS, Pixels, tablets, and ultrabooks.',
  },
  {
    id: 'braided-100w-usbc',
    name: '100W Braided USB-C Cable (1.5 m)',
    shortSubtitle: 'E-Marker chip · Cyan anodized connector ring',
    category: 'cables',
    brandTag: 'Planet Power',
    price: 349,
    mrp: 799,
    rating: 4.7,
    reviewCount: 528,
    hsn: '8544',
    gstPercent: 18,
    badge: 'Value Pack',
    universal: true,
    compatibleModels: ALL_MODELS.map((m) => m.model),
    variants: [
      { id: 'chr', name: 'Charcoal / Cyan Ring', swatch: '#28323D', sku: 'PA-CBL-100W-15', stock: 54, image: '/images/prod-cable-braided.jpg' },
    ],
    specs: [
      { label: 'Length', value: '1.5 m tangle-free nylon weave' },
      { label: 'Max Power', value: '100W (20V / 5A) with built-in E-Marker chip' },
      { label: 'Bend Test', value: '25,000+ bend cycles reinforced neck' },
      { label: 'Data Speed', value: 'USB 2.0 · 480 Mbps reliable sync' },
    ],
    warranty: '12 months frayed-neck replacement warranty',
    description:
      'Thick double-braided jacket paired with machined aluminum shells that don’t split open at the neck after three months in a backpack.',
  },
  {
    id: 'pulse-anc-earbuds',
    name: 'Slate ANC True Wireless Earbuds',
    shortSubtitle: '32 dB noise cancellation · 38 hrs total playtime',
    category: 'audio',
    brandTag: 'Planet Audio',
    price: 1699,
    mrp: 3999,
    rating: 4.6,
    reviewCount: 194,
    hsn: '8518',
    gstPercent: 18,
    badge: 'New',
    universal: true,
    compatibleModels: ALL_MODELS.map((m) => m.model),
    variants: [
      { id: 'obs', name: 'Matte Charcoal', swatch: '#1F262E', sku: 'PA-TWS-ANC-06', stock: 16, image: '/images/prod-earbuds.jpg' },
    ],
    specs: [
      { label: 'Drivers', value: '11 mm dynamic balanced bass drivers' },
      { label: 'Calls', value: '4-mic ENC wind-reduction system' },
      { label: 'Battery', value: '7 hrs buds / 38 hrs with USB-C case' },
      { label: 'Protection', value: 'IPX4 splash & sweat resistant' },
    ],
    warranty: '12 months carry-in / courier replacement warranty',
    description:
      'Pocket-sized matte case that avoids micro-scratches, crisp call mics for Indian street traffic, and low-latency pairing across Android and iOS.',
  },
];

export const INITIAL_DEMO_ORDERS: DemoOrder[] = [
  {
    orderId: 'PP-2026-8419',
    placedAt: '23 Dec 2026, 02:14 PM',
    customerName: 'Arjun Nair',
    pincode: '682001',
    city: 'Kochi, Kerala',
    paymentMethod: 'Prepaid (UPI)',
    courier: 'Delhivery Surface',
    awb: 'DLV948271654IN',
    total: 748,
    statusStep: 2,
    itemsSummary: 'Crystal MagSafe Hybrid Case (iPhone 15 Pro) × 1, 100W Braided USB-C Cable × 1',
  },
  {
    orderId: 'PP-2026-8392',
    placedAt: '21 Dec 2026, 11:05 AM',
    customerName: 'Meera Krishnan',
    pincode: '600018',
    city: 'Chennai, Tamil Nadu',
    paymentMethod: 'Cash on Delivery',
    courier: 'Shiprocket — Blue Dart',
    awb: 'BD829104431IN',
    total: 1299,
    statusStep: 4,
    itemsSummary: '65W GaN Dual USB-C Wall Charger × 1',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function checkIndianPincode(pin: string): {
  valid: boolean;
  message: string;
  eta?: string;
  cod?: boolean;
  zone?: string;
} {
  const clean = pin.replace(/\D/g, '');
  if (clean.length !== 6) {
    return { valid: false, message: 'Enter a valid 6-digit Indian pincode.' };
  }
  const first = clean[0];
  if (first === '0' || first === '9') {
    return { valid: false, message: 'Courier service unavailable for this pincode.' };
  }
  if (['1', '4', '5', '6'].includes(first)) {
    return {
      valid: true,
      zone: 'Express Zone',
      eta: '2–4 business days',
      cod: true,
      message: 'Express courier & COD available',
    };
  }
  return {
    valid: true,
    zone: 'Standard Zone',
    eta: '4–6 business days',
    cod: true,
    message: 'Pan-India courier & COD available',
  };
}
