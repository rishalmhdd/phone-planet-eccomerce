import React, { useEffect, useState } from 'react';
import { DemoOrder, formatINR } from '../data/catalog';
import { CheckIcon, CloseIcon } from './Icons';

const TRACK_STEPS = [
  { label: 'Order confirmed', note: 'GST invoice generated' },
  { label: 'Packed at store', note: 'Model & quality checked' },
  { label: 'Handed to courier', note: 'AWB scan completed' },
  { label: 'Out for delivery', note: 'Local hub attempt' },
  { label: 'Delivered', note: 'Signed at pincode' },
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

  useEffect(() => {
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
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#0C1016]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Track your order"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[2px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0C1016] px-6 py-4 text-white">
          <div>
            <h2 className="font-display text-[15px] font-semibold">Track shipment</h2>
            <p className="text-[12px] text-[#98A3B3]">
              Lookup by order ID or courier AWB number
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close tracking modal"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] text-[#98A3B3] transition hover:bg-white/10 hover:text-white"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. PP-2026-8419"
              className="tabular h-10 flex-1 rounded-[2px] border border-[#CFD5DE] px-3 text-[13.5px] text-[#12161C] outline-none focus:border-[#12161C]"
            />
            <button
              type="submit"
              className="h-10 rounded-[2px] bg-[#0C1016] px-5 text-[13px] font-medium text-white transition hover:bg-[#1E2633]"
            >
              Track
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[#818996]">
            <span>Demo IDs:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.orderId}
                type="button"
                onClick={() => {
                  setQuery(o.orderId);
                  setSearchedId(o.orderId);
                }}
                className="tabular underline decoration-[#CFD5DE] underline-offset-4 transition hover:text-[#12161C] hover:decoration-[#12161C]"
              >
                {o.orderId}
              </button>
            ))}
          </div>

          {matched ? (
            <div className="mt-5 border-t border-[#E4E7EC] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <span className="tabular font-semibold text-[#12161C]">
                  {matched.orderId} · <span className="font-normal text-[#5A6270]">{matched.courier}</span>
                </span>
                <span className="tabular text-[12px] font-medium text-[#0B7A75]">
                  AWB {matched.awb}
                </span>
              </div>
              <p className="mt-1 text-[12.5px] text-[#5A6270]">{matched.itemsSummary}</p>
              <p className="tabular mt-0.5 text-[12px] text-[#818996]">
                {matched.customerName}, {matched.city} ({matched.pincode}) ·{' '}
                {formatINR(matched.total)} · {matched.paymentMethod}
              </p>

              <ol className="mt-5 space-y-3.5">
                {TRACK_STEPS.map((st, idx) => {
                  const done = idx <= matched.statusStep;
                  return (
                    <li key={st.label} className="relative flex items-start gap-3">
                      {idx < TRACK_STEPS.length - 1 && (
                        <span
                          className={`absolute left-[9px] top-5 h-[calc(100%-2px)] w-[1px] ${
                            idx < matched.statusStep ? 'bg-[#0B7A75]' : 'bg-[#DCE1E8]'
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border ${
                          done
                            ? 'border-[#0B7A75] bg-[#0B7A75] text-white'
                            : 'border-[#CFD5DE] bg-white'
                        }`}
                      >
                        {done && <CheckIcon className="h-2.5 w-2.5" />}
                      </span>
                      <div>
                        <p
                          className={`text-[13px] font-medium ${
                            done ? 'text-[#12161C]' : 'text-[#9AA2AF]'
                          }`}
                        >
                          {st.label}
                        </p>
                        <p className="text-[11.5px] text-[#818996]">{st.note}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : (
            <div className="mt-5 border-t border-[#E4E7EC] py-8 text-center">
              <p className="text-[13px] font-medium text-[#12161C]">
                No order found for “{searchedId}”
              </p>
              <p className="mt-1 text-[12px] text-[#818996]">
                Select one of the demo IDs above to view shipment status.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
