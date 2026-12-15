import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, RotateCcw, X } from 'lucide-react';
import {
  POPULAR_BRANDS,
  FUEL_TYPES,
  TRANSMISSIONS,
  OWNERSHIP_OPTIONS,
  CITIES,
} from '@/lib/format';

export interface FilterState {
  search: string;
  brand: string;
  model: string;
  minPrice: string;
  maxPrice: string;
  minYear: string;
  maxYear: string;
  fuelType: string;
  transmission: string;
  maxKm: string;
  ownership: string;
  location: string;
}

export const EMPTY_FILTERS: FilterState = {
  search: '',
  brand: '',
  model: '',
  minPrice: '',
  maxPrice: '',
  minYear: '',
  maxYear: '',
  fuelType: '',
  transmission: '',
  maxKm: '',
  ownership: '',
  location: '',
};

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#E5E7EB] py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#101820]"
      >
        <span>{title}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#737373] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FilterPanelContent({
  filters,
  onChange,
  onReset,
  availableModels,
  availableLocations,
}: {
  filters: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  availableModels: string[];
  availableLocations: string[];
}) {
  const inputClass =
    'w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#101820] focus:border-[#F97316] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
        <h3 className="text-sm font-extrabold text-[#101820]">Refine Vehicles</h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear all</span>
        </button>
      </div>

      {/* Brand */}
      <FilterSection title="Brand & Model">
        <div className="space-y-2.5">
          <select
            aria-label="Filter by brand"
            value={filters.brand}
            onChange={(e) => onChange({ brand: e.target.value, model: '' })}
            className={inputClass}
          >
            <option value="">All Brands</option>
            {POPULAR_BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by model"
            value={filters.model}
            onChange={(e) => onChange({ model: e.target.value })}
            className={inputClass}
          >
            <option value="">All Models</option>
            {availableModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range">
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Minimum price"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
            className={inputClass}
          >
            <option value="">Min ₹</option>
            <option value="500000">₹5L</option>
            <option value="1000000">₹10L</option>
            <option value="1500000">₹15L</option>
            <option value="2000000">₹20L</option>
            <option value="3000000">₹30L</option>
          </select>
          <select
            aria-label="Maximum price"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
            className={inputClass}
          >
            <option value="">Max ₹</option>
            <option value="1200000">₹12L</option>
            <option value="1600000">₹16L</option>
            <option value="2000000">₹20L</option>
            <option value="2500000">₹25L</option>
            <option value="4000000">₹40L</option>
          </select>
        </div>
      </FilterSection>

      {/* Manufacturing Year */}
      <FilterSection title="Manufacturing Year">
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Minimum year"
            value={filters.minYear}
            onChange={(e) => onChange({ minYear: e.target.value })}
            className={inputClass}
          >
            <option value="">From Year</option>
            {[2018, 2019, 2020, 2021, 2022, 2023, 2024].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            aria-label="Maximum year"
            value={filters.maxYear}
            onChange={(e) => onChange({ maxYear: e.target.value })}
            className={inputClass}
          >
            <option value="">To Year</option>
            {[2021, 2022, 2023, 2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </FilterSection>

      {/* Fuel Type */}
      <FilterSection title="Fuel Type">
        <div className="flex flex-wrap gap-2">
          {FUEL_TYPES.map((fuel) => {
            const active = filters.fuelType === fuel;
            return (
              <button
                key={fuel}
                type="button"
                onClick={() => onChange({ fuelType: active ? '' : fuel })}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#101820] bg-[#101820] text-white'
                    : 'border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] hover:border-[#101820]/30'
                }`}
              >
                {fuel}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Transmission */}
      <FilterSection title="Transmission">
        <div className="flex flex-wrap gap-2">
          {TRANSMISSIONS.map((tr) => {
            const active = filters.transmission === tr;
            return (
              <button
                key={tr}
                type="button"
                onClick={() => onChange({ transmission: active ? '' : tr })}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#101820] bg-[#101820] text-white'
                    : 'border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] hover:border-[#101820]/30'
                }`}
              >
                {tr}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Kilometres Driven */}
      <FilterSection title="Kilometres Driven" defaultOpen={false}>
        <select
          aria-label="Maximum kilometres driven"
          value={filters.maxKm}
          onChange={(e) => onChange({ maxKm: e.target.value })}
          className={inputClass}
        >
          <option value="">Any Kilometres</option>
          <option value="10000">Under 10,000 km</option>
          <option value="20000">Under 20,000 km</option>
          <option value="30000">Under 30,000 km</option>
          <option value="50000">Under 50,000 km</option>
          <option value="80000">Under 80,000 km</option>
        </select>
      </FilterSection>

      {/* Ownership */}
      <FilterSection title="Ownership" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {OWNERSHIP_OPTIONS.map((own) => {
            const active = filters.ownership === own;
            return (
              <button
                key={own}
                type="button"
                onClick={() => onChange({ ownership: active ? '' : own })}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#101820] bg-[#101820] text-white'
                    : 'border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] hover:border-[#101820]/30'
                }`}
              >
                {own}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Location */}
      <FilterSection title="Registration City" defaultOpen={false}>
        <select
          aria-label="Filter by city"
          value={filters.location}
          onChange={(e) => onChange({ location: e.target.value })}
          className={inputClass}
        >
          <option value="">All Cities</option>
          {Array.from(new Set([...availableLocations, ...CITIES])).map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </FilterSection>
    </div>
  );
}

export function FilterDrawer({
  open,
  onClose,
  filters,
  onChange,
  onReset,
  availableModels,
  availableLocations,
  resultCount,
}: {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  availableModels: string[];
  availableLocations: string[];
  resultCount: number;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#101820]/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xs bg-white h-full flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB]">
              <span className="text-base font-extrabold text-[#101820]">Filters</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-[#737373] hover:text-[#101820]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-3">
              <FilterPanelContent
                filters={filters}
                onChange={onChange}
                onReset={onReset}
                availableModels={availableModels}
                availableLocations={availableLocations}
              />
            </div>
            <div className="p-4 border-t border-[#E5E7EB] bg-[#F7F8FA]">
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white"
              >
                Show {resultCount} Vehicle{resultCount === 1 ? '' : 's'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

