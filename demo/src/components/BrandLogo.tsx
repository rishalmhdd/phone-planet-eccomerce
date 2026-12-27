import React from 'react';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
}

/**
 * Restrained typographic retail wordmark with a crisp image mark from the client.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ tone = 'light' }) => {
  const isLight = tone === 'light';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/planet-logo.jpg"
        alt="Phone Planet"
        className={`h-7 w-7 rounded-[2px] object-cover ${
          isLight ? 'ring-1 ring-white/15' : 'ring-1 ring-black/10'
        }`}
      />
      <span
        className={`font-display text-[17px] font-semibold tracking-[-0.02em] leading-none ${
          isLight ? 'text-white' : 'text-[#12161C]'
        }`}
      >
        Phone Planet
      </span>
    </span>
  );
};
