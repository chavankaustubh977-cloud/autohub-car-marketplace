import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, RotateCcw, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { POPULAR_BRANDS, FUEL_TYPES, TRANSMISSIONS, CITIES } from '@/lib/format';
import { apiRequest } from '@/lib/api';
import type { CarsListResponse } from '@/types';

const BUDGET_OPTIONS = [
  { label: '₹5 Lakh', value: '500000' },
  { label: '₹10 Lakh', value: '1000000' },
  { label: '₹15 Lakh', value: '1500000' },
  { label: '₹20 Lakh', value: '2000000' },
  { label: '₹25 Lakh', value: '2500000' },
  { label: '₹35 Lakh', value: '3500000' },
  { label: '₹50 Lakh', value: '5000000' },
];

export function VehicleSearch({ variant = 'hero' }: { variant?: 'hero' | 'standalone' }) {
  const navigate = useNavigate();

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [transmission, setTransmission] = useState('');
  const [location, setLocation] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(true);

  const [availableModels, setAvailableModels] = useState<Array<{ brand: string; model: string }>>([]);
  const [availableLocations, setAvailableLocations] = useState<string[]>([...CITIES]);

  useEffect(() => {
    apiRequest<CarsListResponse>('/api/cars?limit=1')
      .then((res) => {
        if (res.models?.length) setAvailableModels(res.models);
        if (res.locations?.length) {
          const merged = Array.from(new Set([...res.locations, ...CITIES]));
          setAvailableLocations(merged);
        }
      })
      .catch(() => {});
  }, []);

  const filteredModels = availableModels
    .filter((m) => !brand || m.brand.toLowerCase() === brand.toLowerCase())
    .map((m) => m.model);

  const uniqueModels = Array.from(new Set(filteredModels));

  const activeFilters = [
    brand && { key: 'brand', label: brand, clear: () => { setBrand(''); setModel(''); } },
    model && { key: 'model', label: model, clear: () => setModel('') },
    minPrice && { key: 'minPrice', label: `Min ₹${Number(minPrice) / 100000}L`, clear: () => setMinPrice('') },
    maxPrice && { key: 'maxPrice', label: `Max ₹${Number(maxPrice) / 100000}L`, clear: () => setMaxPrice('') },
    fuelType && { key: 'fuelType', label: fuelType, clear: () => setFuelType('') },
    transmission && { key: 'transmission', label: transmission, clear: () => setTransmission('') },
    location && { key: 'location', label: location, clear: () => setLocation('') },
  ].filter(Boolean) as Array<{ key: string; label: string; clear: () => void }>;

  const handleClear = () => {
    setBrand('');
    setModel('');
    setMinPrice('');
    setMaxPrice('');
    setFuelType('');
    setTransmission('');
    setLocation('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (brand) params.set('brand', brand);
    if (model) params.set('model', model);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (fuelType) params.set('fuelType', fuelType);
    if (transmission) params.set('transmission', transmission);
    if (location) params.set('location', location);
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const selectClass =
    'w-full appearance-none rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 pr-9 text-sm font-medium text-[#101820] transition-all duration-200 hover:border-[#101820]/30 focus:border-[#F97316] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316]/25';

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-6 shadow-[0_24px_60px_-15px_rgba(16,24,32,0.22)] ${
        variant === 'hero' ? '' : 'mx-auto max-w-6xl'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#101820] text-[#F97316]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#101820]">
            Vehicle Discovery Search
          </h2>
          {activeFilters.length > 0 && (
            <span className="rounded-full bg-[#F97316]/12 px-2.5 py-0.5 text-xs font-bold text-[#F97316] tabular-nums">
              {activeFilters.length} selected
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#737373] hover:text-[#101820] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Search</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="sm:hidden inline-flex items-center gap-1 text-xs font-bold text-[#F97316]"
          >
            <span>{showAdvanced ? 'Compact' : 'More Filters'}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Fields Grid */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Brand */}
        <div>
          <label htmlFor="hero-brand" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
            Brand
          </label>
          <div className="relative">
            <select
              id="hero-brand"
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setModel('');
              }}
              className={selectClass}
            >
              <option value="">All Brands</option>
              {POPULAR_BRANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
          </div>
        </div>

        {/* Model */}
        <div>
          <label htmlFor="hero-model" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
            Model
          </label>
          <div className="relative">
            <select
              id="hero-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className={selectClass}
            >
              <option value="">All Models</option>
              {uniqueModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
          </div>
        </div>

        {/* Min Budget */}
        <div>
          <label htmlFor="hero-min-budget" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
            Min Budget
          </label>
          <div className="relative">
            <select
              id="hero-min-budget"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className={selectClass}
            >
              <option value="">No Minimum</option>
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
          </div>
        </div>

        {/* Max Budget */}
        <div>
          <label htmlFor="hero-max-budget" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
            Max Budget
          </label>
          <div className="relative">
            <select
              id="hero-max-budget"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className={selectClass}
            >
              <option value="">No Maximum</option>
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
          </div>
        </div>
      </div>

      {/* Second Row */}
      <AnimatePresence initial={false}>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end"
          >
            {/* Fuel Type */}
            <div>
              <label htmlFor="hero-fuel" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                Fuel Type
              </label>
              <div className="relative">
                <select
                  id="hero-fuel"
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All Fuel Types</option>
                  {FUEL_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              </div>
            </div>

            {/* Transmission */}
            <div>
              <label htmlFor="hero-transmission" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                Transmission
              </label>
              <div className="relative">
                <select
                  id="hero-transmission"
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Any Gearbox</option>
                  {TRANSMISSIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              </div>
            </div>

            {/* Location */}
            <div>
              <label htmlFor="hero-location" className="block text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                Location
              </label>
              <div className="relative">
                <select
                  id="hero-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={selectClass}
                >
                  <option value="">All Cities</option>
                  {availableLocations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              </div>
            </div>

            {/* Animated Search CTA */}
            <div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.975 }}
                className="flex w-full h-[42px] items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 transition-colors hover:bg-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101820]"
              >
                <Search className="w-4 h-4" />
                <span>Search Vehicles</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Filter Indicators */}
      <AnimatePresence>
        {activeFilters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="mt-4 pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center gap-2"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
              Selected:
            </span>
            {activeFilters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={f.clear}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#101820] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#F97316] transition-colors"
              >
                <span>{f.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

