import React from 'react';

export function AutoHubLogo({ light = false, size = 'md' }: { light?: boolean; size?: 'sm' | 'md' }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`relative flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
          size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
        } ${light ? 'bg-white text-[#101820]' : 'bg-[#101820] text-white'}`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5" aria-hidden="true">
          <path
            d="M5 19.5L8.4 11.8C9.1 10.2 10.7 9.2 12.4 9.2H19.6C21.3 9.2 22.9 10.2 23.6 11.8L27 19.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M3.5 20.5H28.5"
            stroke="#F97316"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="9.5" cy="22.5" r="2.3" fill="currentColor" />
          <circle cx="22.5" cy="22.5" r="2.3" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${size === 'sm' ? 'text-lg' : 'text-xl'} ${
            light ? 'text-white' : 'text-[#101820]'
          }`}
        >
          Auto<span className="text-[#F97316]">Hub</span>
        </span>
      </span>
    </span>
  );
}

export function BrandEmblem({ brand }: { brand: string }) {
  const b = brand.toLowerCase();
  // Clean geometric automotive brand emblems
  if (b.includes('maruti')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <path d="M20 6L32 18L20 34L8 22L20 6Z" stroke="currentColor" strokeWidth="2.2" />
        <path d="M14 20L20 14L26 20L20 26L14 20Z" fill="#F97316" />
      </svg>
    );
  }
  if (b.includes('hyundai')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <ellipse cx="20" cy="20" rx="15" ry="9.5" stroke="currentColor" strokeWidth="2.2" />
        <path d="M13 24L16.5 16M23.5 24L27 16M15.5 20H24.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (b.includes('tata')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <ellipse cx="20" cy="20" rx="15" ry="10" stroke="currentColor" strokeWidth="2.2" />
        <path d="M12 16H28M20 16V27" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (b.includes('honda')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <rect x="7" y="8" width="26" height="24" rx="5" stroke="currentColor" strokeWidth="2.2" />
        <path d="M14 14V26M26 14V26M14 20H26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (b.includes('mahindra')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <path d="M7 26L13 13L20 22L27 13L33 26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 27H26" stroke="#F97316" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (b.includes('toyota')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <ellipse cx="20" cy="20" rx="15" ry="10" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="20" cy="20" rx="5" ry="9.5" stroke="currentColor" strokeWidth="1.9" />
        <ellipse cx="20" cy="16" rx="10" ry="4" stroke="currentColor" strokeWidth="1.9" />
      </svg>
    );
  }
  if (b.includes('kia')) {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <path d="M7 25V15L15 21V15M20 15V25M25 25L29.5 15L34 25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // Volkswagen
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="2.2" />
      <path d="M13 13L20 24L27 13M15 21L20 29L25 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

