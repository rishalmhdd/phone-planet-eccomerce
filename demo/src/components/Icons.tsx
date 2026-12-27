import React from 'react';

interface IconProps {
  className?: string;
}

/* Purpose-built 1.5px square-cap utility icons — minimal set, no decorative clutter. */

export const SearchIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
    <circle cx="8" cy="8" r="5.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12.2 12.2L15.75 15.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
);

export const BagIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
    <path d="M3.25 6.25H14.75L14 15.25H4L3.25 6.25Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6.25 6.25V5C6.25 3.48 7.48 2.25 9 2.25C10.52 2.25 11.75 3.48 11.75 5V6.25" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
    <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
    <path d="M2.5 8H13M9.25 4.25L13 8L9.25 11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 14 14" fill="none" className={className} aria-hidden="true">
    <path d="M2.5 7.25L5.5 10.25L11.5 3.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ className = 'h-3 w-3' }) => (
  <svg viewBox="0 0 12 12" fill="none" className={className} aria-hidden="true">
    <path d="M6 2V10M2 6H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
);

export const MinusIcon: React.FC<IconProps> = ({ className = 'h-3 w-3' }) => (
  <svg viewBox="0 0 12 12" fill="none" className={className} aria-hidden="true">
    <path d="M2 6H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
  </svg>
);
