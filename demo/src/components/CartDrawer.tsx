import React, { useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
  ArrowRight,
} from 'lucide-react';
import { DemoOrder, STORE_INFO, formatINR } from '../data/catalog';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  variantName: string;
  sku: string;
  selectedModel: string;
  image: string;
  price: number;
  mrp: number;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onPlaceDemoOrder: (order: DemoOrder) => void;
  onOpenTrackOrder: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onPlaceDemoOrder,
  onOpenTrackOrder,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Prepaid (UPI)' | 'Cash on Delivery'>(
    'Prepaid (UPI)'
  );
  const [lastOrder, setLastOrder] = useState<DemoOrder | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = appliedCoupon === 'PLANET10' ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = subtotal - discount;
  const qualifiesFreeShipping =
    afterDiscount >= STORE_INFO.freeShippingThreshold || appliedCoupon === 'FREESHIP';
  const shippingFee = items.length === 0 ? 0 : qualifiesFreeShipping ? 0 : STORE_INFO.flatShippingFee;
  const codCharge =
    step !== 'cart' && paymentMethod === 'Cash on Delivery' && items.length > 0
      ? STORE_INFO.codFee
      : 0;
  const grandTotal = afterDiscount + shippingFee + codCharge;
  const freeShipRemaining = Math.max(0, STORE_INFO.freeShippingThreshold - afterDiscount);
  const progressPct = Math.min(100, (afterDiscount / STORE_INFO.freeShippingThreshold) * 100);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'PLANET10') {
      setAppliedCoupon('PLANET10');
      setCouponMsg('10% welcome discount applied.');
    } else if (code === 'FREESHIP') {
      setAppliedCoupon('FREESHIP');
      setCouponMsg('Free courier delivery unlocked.');
    } else {
      setCouponMsg('Try sample code PLANET10 or FREESHIP.');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const orderNum = Math.floor(1000 + Math.random() * 8999);
    const newOrder: DemoOrder = {
      orderId: `PP-2026-${orderNum}`,
      placedAt: 'Just now (Demo Order)',
      customerName: customerName.trim() || 'Demo Customer',
      pincode: pincode.trim() || '682001',
      city: city.trim() || 'India',
      paymentMethod,
      courier: paymentMethod === 'Prepaid (UPI)' ? 'Delhivery Air' : 'Shiprocket Surface',
      awb: `PA${Math.floor(100000000 + Math.random() * 899999999)}IN`,
      total: grandTotal,
      statusStep: 0,
      itemsSummary: items
        .map((i) => `${i.name} (${i.selectedModel}) × ${i.qty}`)
        .join(', '),
    };
    setLastOrder(newOrder);
    onPlaceDemoOrder(newOrder);
    setStep('success');
  };

  const handleClose = () => {
    if (step === 'success') setStep('cart');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#070D14]/60 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-[#E5EAF0] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#0B121B]" />
            <h2 className="text-sm font-semibold text-[#0B121B]">
              {step === 'cart'
                ? `Your Cart (${items.reduce((s, i) => s + i.qty, 0)})`
                : step === 'checkout'
                  ? 'Sample Courier Checkout'
                  : 'Demo Order Confirmed'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-sm text-[#516072] transition hover:bg-[#F4F5F7] hover:text-[#0B121B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping meter */}
        {step === 'cart' && items.length > 0 && (
          <div className="border-b border-[#E5EAF0] bg-[#F8FAFC] px-5 py-3">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <Truck className="h-3.5 w-3.5 shrink-0 text-[#0D6E6B]" />
              {qualifiesFreeShipping ? (
                <span className="font-medium text-[#0D6E6B]">
                  Unlocked free pan-India courier shipping
                </span>
              ) : (
                <span>
                  Add <strong className="tabular">{formatINR(freeShipRemaining)}</strong> more for
                  free shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#0E7C79] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'success' && lastOrder ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8FAF8] text-[#0D6E6B]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[#0B121B]">Demo order created</h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#516072]">
                No real payment was charged. This simulates how customers receive an order ID,
                courier AWB, and WhatsApp tracking link after checkout.
              </p>

              <div className="mt-5 w-full rounded-sm border border-[#E5EAF0] bg-[#F8FAFC] p-4 text-left text-xs">
                <div className="flex justify-between py-1">
                  <span className="text-[#788698]">Order ID</span>
                  <span className="tabular font-semibold text-[#0B121B]">{lastOrder.orderId}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#788698]">Courier</span>
                  <span className="font-medium text-[#0B121B]">{lastOrder.courier}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#788698]">AWB Number</span>
                  <span className="tabular font-medium text-[#0B121B]">{lastOrder.awb}</span>
                </div>
                <div className="flex justify-between border-t border-[#E5EAF0] pt-2 mt-1">
                  <span className="text-[#788698]">Total ({lastOrder.paymentMethod})</span>
                  <span className="tabular font-semibold text-[#0B121B]">
                    {formatINR(lastOrder.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setStep('cart');
                  onOpenTrackOrder(lastOrder.orderId);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B121B] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#172436]"
              >
                Track This Order Live
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="demo-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="rounded-sm border border-[#E5EAF0] bg-[#F8FAFC] px-3 py-2 text-[11px] text-[#516072]">
                Sample flow preview — in production this connects directly to{' '}
                <strong className="text-[#0B121B]">Razorpay / Cashfree</strong> &amp;{' '}
                <strong className="text-[#0B121B]">Shiprocket / Delhivery</strong>.
              </div>

              <div>
                <label className="text-xs font-medium text-[#0B121B]">Full name</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rahul Menon"
                  className="mt-1 w-full rounded-sm border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0B121B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#0B121B]">Mobile (WhatsApp)</label>
                  <input
                    required
                    inputMode="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="tabular mt-1 w-full rounded-sm border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0B121B]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#0B121B]">Pincode</label>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="682001"
                    className="tabular mt-1 w-full rounded-sm border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0B121B]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#0B121B]">City &amp; State</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kochi, Kerala"
                  className="mt-1 w-full rounded-sm border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0B121B]"
                />
              </div>

              <div>
                <span className="text-xs font-medium text-[#0B121B]">Payment method</span>
                <div className="mt-2 space-y-2">
                  <label className="flex cursor-pointer items-center justify-between rounded-sm border border-[#CBD5E1] px-3 py-2.5 text-xs transition has-[:checked]:border-[#0B121B] has-[:checked]:bg-[#F8FAFC]">
                    <span className="flex items-center gap-2 font-medium text-[#0B121B]">
                      <input
                        type="radio"
                        name="pay"
                        checked={paymentMethod === 'Prepaid (UPI)'}
                        onChange={() => setPaymentMethod('Prepaid (UPI)')}
                        className="accent-[#0B121B]"
                      />
                      UPI / Cards / Netbanking
                    </span>
                    <span className="text-[11px] font-medium text-[#0D6E6B]">No extra fee</span>
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-sm border border-[#CBD5E1] px-3 py-2.5 text-xs transition has-[:checked]:border-[#0B121B] has-[:checked]:bg-[#F8FAFC]">
                    <span className="flex items-center gap-2 font-medium text-[#0B121B]">
                      <input
                        type="radio"
                        name="pay"
                        checked={paymentMethod === 'Cash on Delivery'}
                        onChange={() => setPaymentMethod('Cash on Delivery')}
                        className="accent-[#0B121B]"
                      />
                      Cash on Delivery (COD)
                    </span>
                    <span className="tabular text-[11px] text-[#516072]">
                      +{formatINR(STORE_INFO.codFee)} handling
                    </span>
                  </label>
                </div>
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F5F7] text-[#788698]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="mt-4 text-sm font-medium text-[#0B121B]">Your cart is empty</p>
              <p className="mt-1 max-w-[220px] text-xs text-[#788698]">
                Select your phone model to browse matching covers, chargers, and accessories.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 border-b border-[#E5EAF0] pb-4 last:border-b-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-sm bg-[#F4F5F7] object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#0B121B]">{item.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#516072]">
                          {item.variantName} · {item.selectedModel}
                        </p>
                      </div>
                      <button
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#94A3B8] transition hover:text-[#C62828]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-sm border border-[#E5EAF0]">
                        <button
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="px-2 py-1 text-[#516072] hover:bg-[#F4F5F7]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular px-2.5 text-xs font-medium text-[#0B121B]">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="px-2 py-1 text-[#516072] hover:bg-[#F4F5F7]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="tabular text-sm font-semibold text-[#0B121B]">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Sample Coupon Box */}
              <form onSubmit={handleApplyCoupon} className="pt-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#788698]" />
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon (try PLANET10)"
                      className="w-full rounded-sm border border-[#CBD5E1] py-2 pl-8 pr-3 text-xs uppercase outline-none placeholder:normal-case focus:border-[#0B121B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-sm border border-[#0B121B] px-3.5 py-2 text-xs font-medium text-[#0B121B] transition hover:bg-[#0B121B] hover:text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className="mt-1.5 text-[11px] text-[#0D6E6B]">{couponMsg}</p>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Drawer footer totals */}
        {step !== 'success' && items.length > 0 && (
          <div className="border-t border-[#E5EAF0] bg-white px-5 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#516072]">
                <span>Subtotal (incl. GST)</span>
                <span className="tabular text-[#0B121B]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#0D6E6B]">
                  <span>Coupon ({appliedCoupon})</span>
                  <span className="tabular">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#516072]">
                <span>Courier shipping</span>
                <span className="tabular text-[#0B121B]">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
              {codCharge > 0 && (
                <div className="flex justify-between text-[#516072]">
                  <span>COD handling fee</span>
                  <span className="tabular text-[#0B121B]">{formatINR(codCharge)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E5EAF0] pt-2 text-sm font-semibold text-[#0B121B]">
                <span>Total Payable</span>
                <span className="tabular">{formatINR(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B121B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#172436]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="rounded-sm border border-[#CBD5E1] px-4 py-3 text-xs font-medium text-[#516072] hover:text-[#0B121B]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="demo-checkout-form"
                  className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#0B121B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#172436]"
                >
                  Place Demo Order
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
