import React, { useState } from 'react';
import { DemoOrder, STORE_INFO, formatINR } from '../data/catalog';
import { ArrowRightIcon, CheckIcon, CloseIcon, MinusIcon, PlusIcon } from './Icons';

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
      placedAt: 'Just now (Demo)',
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
      className="fixed inset-0 z-50 flex justify-end bg-[#0C1016]/55"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={handleClose}
    >
      <div
        className="animate-drawer-in flex h-full w-full max-w-[430px] flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4E7EC] px-6 py-4">
          <h2 className="font-display text-[15px] font-semibold text-[#12161C]">
            {step === 'cart'
              ? `Cart (${items.reduce((s, i) => s + i.qty, 0)})`
              : step === 'checkout'
                ? 'Courier Checkout Preview'
                : 'Order Confirmed'}
          </h2>
          <button
            onClick={handleClose}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] text-[#5A6270] transition hover:bg-[#F2F3F5] hover:text-[#12161C]"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {step === 'cart' && items.length > 0 && (
          <div className="border-b border-[#E4E7EC] bg-[#F8F9FA] px-6 py-3">
            <p className="text-[12px] text-[#454D59]">
              {qualifiesFreeShipping ? (
                <span className="font-medium text-[#0B7A75]">Free pan-India courier unlocked.</span>
              ) : (
                <>
                  Add <strong className="tabular font-semibold">{formatINR(freeShipRemaining)}</strong>{' '}
                  more for free delivery.
                </>
              )}
            </p>
            <div className="mt-2 h-[2px] w-full bg-[#DCE1E8]">
              <div
                className="h-full bg-[#0B7A75] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'success' && lastOrder ? (
            <div className="flex h-full flex-col justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#E8F5F4] text-[#0B7A75]">
                <CheckIcon className="h-4 w-4" />
              </div>
              <h3 className="mt-4 font-display text-[20px] font-semibold text-[#12161C]">
                Sample order placed
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#5A6270]">
                No real charge was made. This previews the order ID, AWB code, and tracking flow
                your customers receive after checkout.
              </p>

              <dl className="mt-5 divide-y divide-[#ECEFF3] border-y border-[#E4E7EC] text-[12.5px]">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#818996]">Order ID</dt>
                  <dd className="tabular font-semibold text-[#12161C]">{lastOrder.orderId}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#818996]">Courier</dt>
                  <dd className="font-medium text-[#12161C]">{lastOrder.courier}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#818996]">AWB Number</dt>
                  <dd className="tabular font-medium text-[#12161C]">{lastOrder.awb}</dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#818996]">Total ({lastOrder.paymentMethod})</dt>
                  <dd className="tabular font-semibold text-[#12161C]">
                    {formatINR(lastOrder.total)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setStep('cart');
                  onOpenTrackOrder(lastOrder.orderId);
                }}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-[#0C1016] text-[13px] font-medium text-white transition hover:bg-[#1E2633]"
              >
                Open Order Tracker
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="demo-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <p className="border-l-2 border-[#0B7A75] pl-3 text-[12px] text-[#5A6270]">
                Demo checkout — live builds connect to Razorpay / Cashfree and Shiprocket /
                Delhivery.
              </p>

              <div>
                <label className="text-[12.5px] font-medium text-[#12161C]">Full name</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rahul Menon"
                  className="mt-1 h-10 w-full rounded-[2px] border border-[#CFD5DE] px-3 text-[13.5px] outline-none focus:border-[#12161C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12.5px] font-medium text-[#12161C]">Mobile</label>
                  <input
                    required
                    inputMode="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="tabular mt-1 h-10 w-full rounded-[2px] border border-[#CFD5DE] px-3 text-[13.5px] outline-none focus:border-[#12161C]"
                  />
                </div>
                <div>
                  <label className="text-[12.5px] font-medium text-[#12161C]">Pincode</label>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="682001"
                    className="tabular mt-1 h-10 w-full rounded-[2px] border border-[#CFD5DE] px-3 text-[13.5px] outline-none focus:border-[#12161C]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[12.5px] font-medium text-[#12161C]">City &amp; State</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kochi, Kerala"
                  className="mt-1 h-10 w-full rounded-[2px] border border-[#CFD5DE] px-3 text-[13.5px] outline-none focus:border-[#12161C]"
                />
              </div>

              <div>
                <span className="text-[12.5px] font-medium text-[#12161C]">Payment</span>
                <div className="mt-2 divide-y divide-[#E4E7EC] rounded-[2px] border border-[#CFD5DE]">
                  <label className="flex cursor-pointer items-center justify-between px-3.5 py-3 text-[13px] transition has-[:checked]:bg-[#F8F9FA]">
                    <span className="flex items-center gap-2.5 font-medium text-[#12161C]">
                      <input
                        type="radio"
                        name="pay"
                        checked={paymentMethod === 'Prepaid (UPI)'}
                        onChange={() => setPaymentMethod('Prepaid (UPI)')}
                        className="accent-[#0C1016]"
                      />
                      UPI / Cards / Netbanking
                    </span>
                    <span className="text-[11.5px] text-[#0B7A75]">No fee</span>
                  </label>
                  <label className="flex cursor-pointer items-center justify-between px-3.5 py-3 text-[13px] transition has-[:checked]:bg-[#F8F9FA]">
                    <span className="flex items-center gap-2.5 font-medium text-[#12161C]">
                      <input
                        type="radio"
                        name="pay"
                        checked={paymentMethod === 'Cash on Delivery'}
                        onChange={() => setPaymentMethod('Cash on Delivery')}
                        className="accent-[#0C1016]"
                      />
                      Cash on Delivery
                    </span>
                    <span className="tabular text-[11.5px] text-[#5A6270]">
                      +{formatINR(STORE_INFO.codFee)}
                    </span>
                  </label>
                </div>
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col justify-center text-center">
              <p className="text-[14px] font-medium text-[#12161C]">Your cart is empty.</p>
              <p className="mt-1 text-[13px] text-[#818996]">
                Choose a phone model to browse matching covers and accessories.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 border-b border-[#ECEFF3] pb-4 last:border-b-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-[2px] bg-[#F2F3F5] object-cover"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-semibold text-[#12161C]">{item.name}</p>
                        <p className="mt-0.5 text-[12px] text-[#5A6270]">
                          {item.variantName} · {item.selectedModel}
                        </p>
                      </div>
                      <button
                        onClick={() => onRemove(item.key)}
                        className="text-[11.5px] text-[#818996] underline-offset-2 transition hover:text-[#B42318] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2.5">
                      <div className="inline-flex items-center rounded-[2px] border border-[#CFD5DE]">
                        <button
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1.5 text-[#5A6270] hover:bg-[#F2F3F5]"
                        >
                          <MinusIcon />
                        </button>
                        <span className="tabular px-2.5 text-[12.5px] font-medium text-[#12161C]">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="px-2.5 py-1.5 text-[#5A6270] hover:bg-[#F2F3F5]"
                        >
                          <PlusIcon />
                        </button>
                      </div>
                      <span className="tabular text-[14px] font-semibold text-[#12161C]">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <form onSubmit={handleApplyCoupon} className="pt-2">
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (PLANET10)"
                    className="h-9 flex-1 rounded-[2px] border border-[#CFD5DE] px-3 text-[12.5px] uppercase outline-none placeholder:normal-case placeholder:text-[#9AA2AF] focus:border-[#12161C]"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-[2px] border border-[#12161C] px-4 text-[12.5px] font-medium text-[#12161C] transition hover:bg-[#0C1016] hover:text-white"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && <p className="mt-1.5 text-[12px] text-[#0B7A75]">{couponMsg}</p>}
              </form>
            </div>
          )}
        </div>

        {step !== 'success' && items.length > 0 && (
          <div className="border-t border-[#E4E7EC] bg-white px-6 py-4">
            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between text-[#5A6270]">
                <span>Subtotal (incl. GST)</span>
                <span className="tabular text-[#12161C]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#0B7A75]">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="tabular">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A6270]">
                <span>Courier shipping</span>
                <span className="tabular text-[#12161C]">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
              {codCharge > 0 && (
                <div className="flex justify-between text-[#5A6270]">
                  <span>COD handling</span>
                  <span className="tabular text-[#12161C]">{formatINR(codCharge)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E4E7EC] pt-2.5 text-[14px] font-semibold text-[#12161C]">
                <span>Total</span>
                <span className="tabular">{formatINR(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-[#0C1016] text-[13.5px] font-medium text-white transition hover:bg-[#1E2633]"
              >
                Checkout
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            ) : (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="h-11 rounded-[2px] border border-[#CFD5DE] px-4 text-[13px] font-medium text-[#5A6270] hover:text-[#12161C]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="demo-checkout-form"
                  className="h-11 flex-1 rounded-[2px] bg-[#0C1016] text-[13.5px] font-medium text-white transition hover:bg-[#1E2633]"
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
