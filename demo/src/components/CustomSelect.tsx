import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface CustomSelectProps {
  label?: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
  invalid?: boolean;
  compact?: boolean;
  align?: 'left' | 'right';
}

/**
 * Accessible custom dropdown / searchable combobox replacing native browser <select>.
 * Crisp architectural borders, keyboard Escape handling, outside-click dismissal,
 * and clean inline filtering for large phone-model lists.
 */
export const CustomSelect: React.FC<CustomSelectProps> = ({
  placeholder,
  value,
  options,
  onChange,
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Type to filter...',
  allowEmpty = false,
  emptyLabel = 'All',
  invalid = false,
  compact = false,
  align = 'left',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) || (o.meta && o.meta.toLowerCase().includes(q))
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    if (searchable) {
      window.setTimeout(() => searchRef.current?.focus(), 20);
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, searchable]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-3 rounded-[2px] border bg-white text-left transition outline-none ${
          compact ? 'h-9 px-3 text-[12.5px]' : 'h-11 px-3.5 text-[13.5px]'
        } ${
          disabled
            ? 'cursor-not-allowed border-[#E4E7EC] bg-[#F7F8FA] text-[#9AA2AF]'
            : invalid
              ? 'border-[#B42318] text-[#12161C]'
              : open
                ? 'border-[#12161C] text-[#12161C]'
                : 'border-[#CFD5DE] text-[#12161C] hover:border-[#8D96A5]'
        }`}
      >
        <span className={`truncate ${selectedOption ? 'font-medium text-[#12161C]' : 'text-[#737B89]'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        {/* Crisp custom hairline chevron */}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 text-[#5A6270] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#12161C]' : ''
          }`}
        >
          <path
            d="M2.5 4.25L6 7.75L9.5 4.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-panel-fade absolute top-[calc(100%+4px)] z-50 min-w-full overflow-hidden rounded-[2px] border border-[#CFD5DE] bg-white shadow-[0_12px_32px_-8px_rgba(12,16,22,0.18)] ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${compact ? 'w-52' : 'w-full'}`}
        >
          {searchable && (
            <div className="border-b border-[#ECEFF3] p-2">
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-[2px] border border-[#E4E7EC] bg-[#F8F9FA] px-2.5 py-1.5 text-[12.5px] text-[#12161C] placeholder:text-[#818996] outline-none focus:border-[#12161C] focus:bg-white"
              />
            </div>
          )}

          <div className="max-h-60 overflow-y-auto py-1">
            {allowEmpty && !query && (
              <button
                type="button"
                role="option"
                aria-selected={value === ''}
                onClick={() => handleSelect('')}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] transition ${
                  value === ''
                    ? 'bg-[#F2F4F7] font-medium text-[#12161C]'
                    : 'text-[#5A6270] hover:bg-[#F7F8FA] hover:text-[#12161C]'
                }`}
              >
                <span>{emptyLabel}</span>
                {value === '' && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M2.25 6.25L4.75 8.75L9.75 3.5"
                      stroke="#0B7A75"
                      strokeWidth="1.6"
                      strokeLinecap="square"
                    />
                  </svg>
                )}
              </button>
            )}

            {filteredOptions.length === 0 ? (
              <p className="px-3.5 py-3 text-[12px] text-[#818996]">No matching options</p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-[13px] transition ${
                      isSelected
                        ? 'bg-[#F2F4F7] font-medium text-[#12161C]'
                        : 'text-[#1E242D] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      {opt.meta && (
                        <span className="tabular text-[11px] text-[#818996]">{opt.meta}</span>
                      )}
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                          <path
                            d="M2.25 6.25L4.75 8.75L9.75 3.5"
                            stroke="#0B7A75"
                            strokeWidth="1.6"
                            strokeLinecap="square"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
