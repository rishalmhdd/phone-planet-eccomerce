import React, { useEffect, useState } from 'react';
import { Check, MapPin, ShieldCheck, Truck, X, AlertCircle, ShoppingBag } from 'lucide-react';
import {
  Product,
  ProductVariant,
  checkIndianPincode,
  formatINR,
  getDiscountPercent,
} from '../data/catalog';

interface ProductModalProps {
  product: Product | null;
  activeModel: string;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, selectedModel: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  activeModel,
  onClose,
  onAddToCart,
}) => {
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedModel, setSelectedModel] = useState('');
  const [modelError, setModelError] = useState(false);
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState<ReturnType<typeof checkIndianPincode> | null>(null);

  useEffect(() => {
    setVariantIdx(0);
    setSelectedModel('');
    setModelError(false);
    setPinResult(null);
  }, [product?.id]);

  if (!product) return null;

  const variant = product.variants[variantIdx] || product.variants[0];
  const discount = getDiscountPercent(product.price, product.mrp);
  const effectiveModel =
    selectedModel ||
    (activeModel && product.compatibleModels.includes(activeModel) ? activeModel : '');

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinResult(checkIndianPincode(pincode));
  };

  const handleAdd = () => {
    if (!product.universal && !effectiveModel) {
      setModelError(true);
      return;
    }
    setModelError(false);
    onAddToCart(product, variant, product.universal ? 'Universal Fit' : effectiveModel);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#070D14]/65 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl sm:flex-row sm:rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5EAF0] bg-white text-[#0B121B] transition hover:bg-[#F4F5F7]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Crisp studio product image well */}
        <div className="relative flex w-full shrink-0 items-center justify-center bg-[#F4F5F7] sm:w-[46%]">
          <img
            src={variant.image}
            alt={`${product.name} — ${variant.name}`}
            className="aspect-square w-full object-cover"
          />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-sm bg-[#0B121B] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-white">
              {product.badge}
            </span>
          )}
        </div>

        {/* Right: Commerce details */}
        <div className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-7">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#516072]">
            <span>{product.brandTag}</span>
            <span className="text-[#CBD5E1]">•</span>
            <span className="tabular">SKU: {variant.sku}</span>
          </div>

          <h2
            id="product-modal-title"
            className="mt-2 text-xl font-semibold tracking-tight text-[#0B121B] sm:text-[23px]"
          >
            {product.name}
          </h2>
          <p className="mt-1 text-sm text-[#516072]">{product.shortSubtitle}</p>

          {/* Price block */}
          <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-b border-[#E5EAF0] pb-4">
            <span className="tabular text-2xl font-semibold text-[#0B121B]">
              {formatINR(product.price)}
            </span>
            <span className="tabular text-sm text-[#788698] line-through">
              MRP {formatINR(product.mrp)}
            </span>
            {discount > 0 && (
              <span className="tabular rounded-sm bg-[#E8FAF8] px-2 py-0.5 text-xs font-semibold text-[#0D6E6B]">
                {discount}% OFF
              </span>
            )}
            <span className="w-full text-[11px] text-[#788698] tabular">
              Inclusive of {product.gstPercent}% GST (HSN {product.hsn})
            </span>
          </div>

          {/* Color / Finish Swatches */}
          {product.variants.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0B121B]">
                  Finish: <span className="font-normal text-[#516072]">{variant.name}</span>
                </span>
                <span className="tabular text-[11px] font-medium text-[#0D6E6B]">
                  {variant.stock <= 10 ? `Only ${variant.stock} left in shop` : 'In stock · Ready to dispatch'}
                </span>
              </div>
              <div className="mt-2 flex gap-2">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantIdx(idx)}
                    className={`flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs transition ${
                      idx === variantIdx
                        ? 'border-[#0B121B] bg-[#F4F5F7] font-medium text-[#0B121B]'
                        : 'border-[#E5EAF0] text-[#516072] hover:border-[#94A3B8]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: v.swatch }}
                    />
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mandatory phone model verification guard (reduces wrong-model returns!) */}
          {!product.universal && (
            <div className="mt-4">
              <label
                htmlFor="modal-model-select"
                className="flex items-center justify-between text-xs font-medium text-[#0B121B]"
              >
                <span>Confirm your exact phone model</span>
                <span className="text-[11px] font-normal text-[#788698]">Required</span>
              </label>
              <select
                id="modal-model-select"
                value={effectiveModel}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  setModelError(false);
                }}
                className={`mt-1.5 w-full rounded-sm border bg-white px-3 py-2.5 text-sm text-[#0B121B] outline-none transition ${
                  modelError
                    ? 'border-[#C62828] ring-1 ring-[#C62828]/20'
                    : 'border-[#CBD5E1] focus:border-[#0B121B]'
                }`}
              >
                <option value="">Select compatible model…</option>
                {product.compatibleModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {modelError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#C62828]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Please confirm your exact phone model before adding to cart.
                </p>
              )}
            </div>
          )}

          {product.universal && (
            <div className="mt-4 flex items-center gap-2 rounded-sm border border-[#E5EAF0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155]">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0D6E6B]" />
              Universal compatibility across Android, iPhone &amp; USB-C devices.
            </div>
          )}

          {/* Add to Cart CTA */}
          <button
            type="button"
            onClick={handleAdd}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B121B] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#172436]"
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Cart · <span className="tabular">{formatINR(product.price)}</span>
          </button>

          {/* Pincode delivery check */}
          <form onSubmit={handleCheckPin} className="mt-5 border-t border-[#E5EAF0] pt-4">
            <label
              htmlFor="pincode-input"
              className="flex items-center gap-1.5 text-xs font-medium text-[#0B121B]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#516072]" />
              Check courier delivery &amp; COD
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="e.g. 682001 or 400001"
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, ''));
                  setPinResult(null);
                }}
                className="tabular flex-1 rounded-sm border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B121B] outline-none placeholder:text-[#94A3B8] focus:border-[#0B121B]"
              />
              <button
                type="submit"
                className="rounded-sm border border-[#0B121B] px-4 py-2 text-xs font-medium text-[#0B121B] transition hover:bg-[#0B121B] hover:text-white"
              >
                Check
              </button>
            </div>
            {pinResult && (
              <p
                className={`mt-2 text-xs ${
                  pinResult.valid ? 'text-[#0D6E6B]' : 'text-[#C62828]'
                }`}
              >
                {pinResult.valid
                  ? `${pinResult.message} · Est. delivery: ${pinResult.eta} (${pinResult.zone})`
                  : pinResult.message}
              </p>
            )}
          </form>

          {/* Description + specs */}
          <p className="mt-5 text-xs leading-relaxed text-[#516072]">{product.description}</p>

          <dl className="mt-4 divide-y divide-[#E5EAF0] border-y border-[#E5EAF0] text-xs">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 py-2">
                <dt className="shrink-0 text-[#788698]">{spec.label}</dt>
                <dd className="text-right font-medium text-[#0B121B]">{spec.value}</dd>
              </div>
            ))}
          </dl>

          {/* Loss prevention / trust micro-footer */}
          <div className="mt-4 grid grid-cols-1 gap-2 text-[11px] text-[#516072] sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D6E6B]" />
              <span>{product.warranty}</span>
            </div>
            <div className="flex items-start gap-2">
              <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D6E6B]" />
              <span>Unboxing video required for transit damage replacement</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
