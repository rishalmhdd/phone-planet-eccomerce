import React, { useEffect, useMemo, useState } from 'react';
import {
  Product,
  ProductVariant,
  checkIndianPincode,
  formatINR,
  getDiscountPercent,
} from '../data/catalog';
import { CustomSelect } from './CustomSelect';
import { CloseIcon } from './Icons';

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

  const modelOptions = useMemo(
    () => (product ? product.compatibleModels.map((m) => ({ value: m, label: m })) : []),
    [product]
  );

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
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#0C1016]/65 p-0 sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[2px] bg-white shadow-2xl sm:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#E4E7EC] bg-white text-[#12161C] transition hover:border-[#12161C]"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>

        {/* Left: Uncluttered product well */}
        <div className="w-full shrink-0 bg-[#F2F3F5] sm:w-[46%]">
          <img
            src={variant.image}
            alt={`${product.name} — ${variant.name}`}
            className="aspect-square h-full w-full object-cover"
          />
        </div>

        {/* Right: Structured retail specification panel */}
        <div className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-8">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[#818996]">
            <span>{product.brandTag}</span>
            <span>/</span>
            <span className="tabular">{variant.sku}</span>
          </div>

          <h2
            id="product-modal-title"
            className="mt-2 font-display text-[22px] font-semibold leading-tight text-[#12161C] sm:text-[25px]"
          >
            {product.name}
          </h2>
          <p className="mt-1 text-[13.5px] text-[#5A6270]">{product.shortSubtitle}</p>

          {/* Price */}
          <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-b border-[#E4E7EC] pb-4">
            <span className="tabular text-[22px] font-semibold text-[#12161C]">
              {formatINR(product.price)}
            </span>
            <span className="tabular text-[13px] text-[#818996] line-through">
              MRP {formatINR(product.mrp)}
            </span>
            {discount > 0 && (
              <span className="tabular text-[12px] font-medium text-[#0B7A75]">
                Save {discount}%
              </span>
            )}
            <span className="w-full text-[11.5px] text-[#818996] tabular">
              Incl. {product.gstPercent}% GST · HSN {product.hsn}
            </span>
          </div>

          {/* Finish Swatches */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-[#12161C]">
                Finish: <span className="font-normal text-[#5A6270]">{variant.name}</span>
              </span>
              <span className="tabular text-[12px] text-[#0B7A75]">
                {variant.stock <= 10 ? `${variant.stock} left in store` : 'In stock'}
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantIdx(idx)}
                  className={`flex items-center gap-2 rounded-[2px] border px-3 py-1.5 text-[12.5px] transition ${
                    idx === variantIdx
                      ? 'border-[#12161C] bg-[#F7F8FA] font-medium text-[#12161C]'
                      : 'border-[#E4E7EC] text-[#5A6270] hover:border-[#9AA2AF]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: v.swatch }}
                  />
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom searchable model selector */}
          {!product.universal ? (
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#12161C]">Confirm phone model</span>
                <span className="text-[11px] text-[#818996]">Required</span>
              </div>
              <CustomSelect
                placeholder="Select exact model"
                value={effectiveModel}
                options={modelOptions}
                searchable
                searchPlaceholder="Search model (e.g. iPhone 15)..."
                invalid={modelError}
                onChange={(val) => {
                  setSelectedModel(val);
                  setModelError(false);
                }}
              />
              {modelError && (
                <p className="mt-1.5 text-[12px] text-[#B42318]">
                  Select your phone model to prevent shipping the wrong fit.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-5 border-l-2 border-[#0B7A75] pl-3 text-[12.5px] text-[#454D59]">
              Universal compatibility across Android, iPhone, and USB-C devices.
            </p>
          )}

          <button
            type="button"
            onClick={handleAdd}
            className="mt-5 h-11 w-full rounded-[2px] bg-[#0C1016] text-[13.5px] font-medium text-white transition hover:bg-[#1E2633]"
          >
            Add to cart — <span className="tabular">{formatINR(product.price)}</span>
          </button>

          {/* Pincode delivery check */}
          <form onSubmit={handleCheckPin} className="mt-6 border-t border-[#E4E7EC] pt-4">
            <label htmlFor="pincode-input" className="text-[12.5px] font-medium text-[#12161C]">
              Delivery &amp; COD estimate
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit pincode (e.g. 682001)"
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, ''));
                  setPinResult(null);
                }}
                className="tabular h-9 flex-1 rounded-[2px] border border-[#CFD5DE] px-3 text-[13px] text-[#12161C] outline-none placeholder:text-[#9AA2AF] focus:border-[#12161C]"
              />
              <button
                type="submit"
                className="h-9 rounded-[2px] border border-[#12161C] px-4 text-[12.5px] font-medium text-[#12161C] transition hover:bg-[#0C1016] hover:text-white"
              >
                Check
              </button>
            </div>
            {pinResult && (
              <p
                className={`mt-2 text-[12px] ${
                  pinResult.valid ? 'text-[#0B7A75]' : 'text-[#B42318]'
                }`}
              >
                {pinResult.valid
                  ? `${pinResult.message} · Est. ${pinResult.eta} (${pinResult.zone})`
                  : pinResult.message}
              </p>
            )}
          </form>

          {/* Specs */}
          <p className="mt-5 text-[13px] leading-relaxed text-[#5A6270]">{product.description}</p>
          <dl className="mt-4 divide-y divide-[#ECEFF3] border-y border-[#E4E7EC] text-[12.5px]">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 py-2">
                <dt className="shrink-0 text-[#818996]">{spec.label}</dt>
                <dd className="text-right font-medium text-[#12161C]">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[12px] leading-relaxed text-[#6E7785]">
            <strong className="font-medium text-[#12161C]">Warranty &amp; returns:</strong>{' '}
            {product.warranty}. Continuous unboxing video required for transit damage replacement.
          </p>
        </div>
      </div>
    </div>
  );
};
