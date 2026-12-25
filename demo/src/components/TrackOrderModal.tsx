import React, { useState } from 'react';
import { Check, Package, Search, Truck, X } from 'lucide-react';
import { DemoOrder, formatINR } from '../data/catalog';

const TRACK_STEPS = [
  { label: 'Order Confirmed', note: 'GST invoice generated' },
  { label: 'Quality Check & Packed', note: 'Packed with protective sleeve' },
  { label: 'Dispatched via Courier', note: 'AWB handed to courier partner' },
  { label: 'Out for Delivery', note: 'Local hub delivery attempt' },
  { label: 'Delivered', note: 'Received at destination pincode' },
];

interface TrackOrderModalProps {
  open: boolean;
  orders: DemoOrder[];
  initialOrderId?: string;
  onClose: () => void;
}

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  open,
  orders,
  initialOrderId,
  onClose,
}) => {
  const [query, setQuery] = useState(initialOrderId || orders[0]?.orderId || '');
  const [searchedId, setSearchedId] = useState(initialOrderId || orders[0]?.orderId || '');

  React.useEffect(() => {
    if (open && initialOrderId) {
      setQuery(initialOrderId);
      setSearchedId(initialOrderId);
    }
  }, [open, initialOrderId]);

  if (!open) return null;

  const matched = orders.find(
    (o) =>
      o.orderId.toLowerCase() === searchedId.trim().toLowerCase() ||
      o.awb.toLowerCase() === searchedId.trim().toLowerCase()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedId(query);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070D14]/65 p-4 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Track your order"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-md bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with solid deep navy matching brand theme */}
        <div className="flex items-center justify-between border-b border-[#192435] bg-[#0A1018] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Truck className="h-4 w-4 text-[#2AC7C2]" />
            <div>
              <h2 className="text-sm font-semibold">Track Courier Shipment</h2>
              <p className="text-[11px] text-[#94A3B8]">
                Enter Order ID or AWB number for live dispatch status
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close tracking modal"
            className="flex h-8 w-8 items-center justify-center rounded-sm text-[#94A3B8] transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#788698]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. PP-2026-8419"
                className="tabular w-full rounded-sm border border-[#CBD5E1] py-2 pl-9 pr-3 text-sm text-[#0B121B] outline-none focus:border-[#0B121B]"
              />
            </div>
            <button
              type="submit"
              className="rounded-sm bg-[#0B121B] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#172436]"
            >
              Track
            </button>
          </form>

          {/* Sample order quick chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#788698]">
            <span>Sample IDs:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.orderId}
                type="button"
                onClick={() => {
                  setQuery(o.orderId);
                  setSearchedId(o.orderId);
                }}
                className="tabular rounded-sm border border-[#E5EAF0] bg-[#F8FAFC] px-2 py-0.5 font-medium text-[#334155] transition hover:border-[#0B121B]"
              >
                {o.orderId}
              </button>
            ))}
          </div>

          {matched ? (
            <div className="mt-5 rounded-sm border border-[#E5EAF0]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-xs">
                <div>
                  <span className="tabular font-semibold text-[#0B121B]">{matched.orderId}</span>
                  <span className="mx-2 text-[#CBD5E1]">|</span>
                  <span className="text-[#516072]">{matched.courier}</span>
                </div>
                <span className="tabular rounded-sm bg-[#E8FAF8] px-2 py-0.5 text-[11px] font-medium text-[#0D6E6B]">
                  AWB: {matched.awb}
                </span>
              </div>

              <div className="p-4">
                <p className="text-xs text-[#516072]">{matched.itemsSummary}</p>
                <p className="mt-1 tabular text-[11px] text-[#788698]">
                  {matched.customerName} · {matched.city} ({matched.pincode}) ·{' '}
                  {formatINR(matched.total)} ({matched.paymentMethod})
                </p>

                <ol className="mt-5 space-y-4">
                  {TRACK_STEPS.map((st, idx) => {
                    const done = idx <= matched.statusStep;
                    const current = idx === matched.statusStep;
                    return (
                      <li key={st.label} className="relative flex items-start gap-3">
                        {idx < TRACK_STEPS.length - 1 && (
                          <span
                            className={`absolute left-[11px] top-6 h-[calc(100%-6px)] w-[1.5px] ${
                              idx < matched.statusStep ? 'bg-[#0D6E6B]' : 'bg-[#E5EAF0]'
                            }`}
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                            done
                              ? 'border-[#0D6E6B] bg-[#0D6E6B] text-white'
                              : 'border-[#CBD5E1] bg-white text-[#94A3B8]'
                          } ${current ? 'ring-4 ring-[#2FE3DC]/25' : ''}`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <div className="pt-0.5">
                          <p
                            className={`text-xs font-medium ${
                              done ? 'text-[#0B121B]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {st.label}
                          </p>
                          <p className="text-[11px] text-[#788698]">{st.note}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-sm border border-dashed border-[#CBD5E1] py-8 text-center">
              <Package className="h-5 w-5 text-[#94A3B8]" />
              <p className="mt-2 text-xs font-medium text-[#0B121B]">No order found for “{searchedId}”</p>
              <p className="mt-0.5 text-[11px] text-[#788698]">
                Click one of the sample order IDs above to preview live tracking.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
