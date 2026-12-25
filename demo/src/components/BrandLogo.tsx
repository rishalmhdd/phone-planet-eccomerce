import React from 'react';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Clean, understated retail wordmark echoing the client's color theme
 * without copying the full poster/grid artwork verbatim.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ tone = 'light', compact = false }) => {
  const isLight = tone === 'light';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/planet-logo.jpg"
        alt="Phone Planet"
        className={`rounded-sm object-cover ${
          compact ? 'h-7 w-7' : 'h-8 w-8'
        } ${isLight ? 'ring-1 ring-white/10' : 'ring-1 ring-black/10'}`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-semibold tracking-[-0.015em] ${
            compact ? 'text-[14px]' : 'text-[15px]'
          } ${isLight ? 'text-white' : 'text-[#111827]'}`}
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          Phone Planet
        </span>
        <span
          className={`mt-0.5 text-[10px] font-medium tracking-[0.04em] ${
            isLight ? 'text-[#8FA0B5]' : 'text-[#6B7280]'
          }`}
        >
          Accessories Store
        </span>
      </div>
    </div>
  );
};
