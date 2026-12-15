import React from 'react';
import { AnimatedCounter } from '@/components/Reveal';

export function StatsCard({
  label,
  value,
  suffix = '',
  icon,
  accent = false,
  subtext,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  accent?: boolean;
  subtext?: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
        accent
          ? 'bg-[#101820] border-[#18232D] text-white'
          : 'bg-white border-[#E5E7EB] text-[#101820]'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-white/70' : 'text-[#737373]'}`}>
          {label}
        </span>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            accent ? 'bg-[#F97316]/15 text-[#F97316]' : 'bg-[#F7F8FA] text-[#101820]'
          }`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 text-3xl font-extrabold tracking-tight">
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
      {subtext && (
        <p className={`mt-1 text-xs ${accent ? 'text-white/60' : 'text-[#737373]'}`}>{subtext}</p>
      )}
    </div>
  );
}

