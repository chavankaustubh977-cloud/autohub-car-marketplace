import React from 'react';
import { formatINR, formatLakhs } from '@/lib/format';

export function PriceDisplay({
  price,
  size = 'md',
  showFullInr = false,
}: {
  price: number;
  size?: 'sm' | 'md' | 'lg';
  showFullInr?: boolean;
}) {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl font-extrabold tracking-tight'
      : size === 'sm'
      ? 'text-base font-bold'
      : 'text-xl font-extrabold tracking-tight';

  return (
    <div className="inline-flex flex-col">
      <span className={`tabular-nums text-[#101820] ${sizeClass}`}>{formatLakhs(price)}</span>
      {showFullInr && (
        <span className="text-xs font-medium text-[#737373] tabular-nums">{formatINR(price)}</span>
      )}
    </div>
  );
}

