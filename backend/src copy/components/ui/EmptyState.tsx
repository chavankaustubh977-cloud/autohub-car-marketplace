import React from 'react';
import { CarFront } from 'lucide-react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-14 text-center max-w-xl mx-auto">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F8FA] text-[#101820] border border-[#E5E7EB]">
        {icon || <CarFront className="w-7 h-7 text-[#F97316]" />}
      </div>
      <h3 className="text-lg font-bold text-[#101820]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#737373] leading-relaxed">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

