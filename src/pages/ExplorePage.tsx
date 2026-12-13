import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  RotateCcw,
} from 'lucide-react';
import type { Car, CarsListResponse } from '@/types';
import { apiRequest } from '@/lib/api';
import { CarCard } from '@/components/CarCard';
import { CarGridSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  FilterPanelContent,
  FilterDrawer,
  EMPTY_FILTERS,
  type FilterState,
} from '@/components/FilterSidebar';

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently Listed' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'km_asc', label: 'Lowest Kilometres Driven' },
  { value: 'year_desc', label: 'Newest Manufacturing Year' },
];

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<FilterState>(() => ({
    search: searchParams.get('search') || '',
    brand: searchParams.get('brand') || '',
    model: searchParams.get('model') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minYear: searchParams.get('minYear') || '',
    maxYear: searchParams.get('maxYear') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    maxKm: searchParams.get('maxKm') || '',
    ownership: searchParams.get('ownership') || '',
    location: searchParams.get('location') || '',
  }));

  const [sort, setSort] = useState(() => searchParams.get('sort') || 'recent');
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [cars, setCars] = useState<Car[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [modelsList, setModelsList] = useState<Array<{ brand: string; model: string }>>([]);
  const [locationsList, setLocationsList] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync incoming URL changes (e.g. clicking brand in footer or hero search)
  useEffect(() => {
    setFilters({
      search: searchParams.get('search') || '',
      brand: searchParams.get('brand') || '',
      model: searchParams.get('model') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minYear: searchParams.get('minYear') || '',
      maxYear: searchParams.get('maxYear') || '',
      fuelType: searchParams.get('fuelType') || '',
      transmission: searchParams.get('transmission') || '',
      maxKm: searchParams.get('maxKm') || '',
      ownership: searchParams.get('ownership') || '',
      location: searchParams.get('location') || '',
    });
    setSort(searchParams.get('sort') || 'recent');
    setPage(1);
  }, [searchParams]);

  const updateFilters = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    setPage(1);

    const params = new URLSearchParams();
    (Object.keys(next) as Array<keyof FilterState>).forEach((k) => {
      if (next[k]) params.set(k, next[k]);
    });
    if (sort !== 'recent') params.set('sort', sort);
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSort('recent');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    (Object.keys(filters) as Array<keyof FilterState>).forEach((k) => {
      if (filters[k]) params.set(k, filters[k]);
    });
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '9');

    apiRequest<CarsListResponse>(`/api/cars?${params.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setCars(res.cars);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setModelsList(res.models || []);
        setLocationsList(res.locations || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters, sort, page]);

  const availableModels = useMemo(() => {
    const filtered = modelsList.filter(
      (m) => !filters.brand || m.brand.toLowerCase() === filters.brand.toLowerCase()
    );
    return Array.from(new Set(filtered.map((m) => m.model)));
  }, [modelsList, filters.brand]);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: keyof FilterState; label: string }> = [];
    if (filters.search) chips.push({ key: 'search', label: `“${filters.search}”` });
    if (filters.brand) chips.push({ key: 'brand', label: filters.brand });
    if (filters.model) chips.push({ key: 'model', label: filters.model });
    if (filters.minPrice) chips.push({ key: 'minPrice', label: `Min ₹${Number(filters.minPrice) / 100000}L` });
    if (filters.maxPrice) chips.push({ key: 'maxPrice', label: `Max ₹${Number(filters.maxPrice) / 100000}L` });
    if (filters.minYear) chips.push({ key: 'minYear', label: `From ${filters.minYear}` });
    if (filters.maxYear) chips.push({ key: 'maxYear', label: `Up to ${filters.maxYear}` });
    if (filters.fuelType) chips.push({ key: 'fuelType', label: filters.fuelType });
    if (filters.transmission) chips.push({ key: 'transmission', label: filters.transmission });
    if (filters.maxKm) chips.push({ key: 'maxKm', label: `≤ ${Number(filters.maxKm).toLocaleString('en-IN')} km` });
    if (filters.ownership) chips.push({ key: 'ownership', label: filters.ownership });
    if (filters.location) chips.push({ key: 'location', label: filters.location });
    return chips;
  }, [filters]);

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              AutoHub Marketplace
            </span>
            <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
              Explore Approved Vehicles
            </h1>
            <p className="mt-1 text-sm text-[#737373] tabular-nums">
              Showing {cars.length} of {total} publicly available listing{total === 1 ? '' : 's'}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
                placeholder="Search brand, model, city..."
                className="w-full rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-4 py-2.5 text-sm text-[#101820] focus:border-[#F97316] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-bold text-[#101820]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#F97316]" />
                <span>Filters</span>
                {activeChips.length > 0 && (
                  <span className="rounded-full bg-[#F97316] px-1.5 text-[11px] text-white">
                    {activeChips.length}
                  </span>
                )}
              </button>

              <div className="relative flex-1 sm:flex-none">
                <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                <select
                  aria-label="Sort vehicles"
                  value={sort}
                  onChange={(e) => {
                    const nextSort = e.target.value;
                    setSort(nextSort);
                    setPage(1);
                    const params = new URLSearchParams(searchParams);
                    if (nextSort === 'recent') params.delete('sort');
                    else params.set('sort', nextSort);
                    setSearchParams(params, { replace: true });
                  }}
                  className="w-full sm:w-56 rounded-xl border border-[#E5E7EB] bg-white pl-10 pr-4 py-2.5 text-sm font-semibold text-[#101820] focus:border-[#F97316] focus:outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        <AnimatePresence>
          {activeChips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-6 flex flex-wrap items-center gap-2"
            >
              <span className="text-xs font-semibold text-[#737373]">Active Filters:</span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => updateFilters({ [chip.key]: '' })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#101820] px-3 py-1 text-xs font-semibold text-white hover:bg-[#F97316] transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-semibold text-[#737373] hover:text-[#101820]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear all</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Desktop Split: Sidebar + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <FilterPanelContent
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
              availableModels={availableModels}
              availableLocations={locationsList}
            />
          </aside>

          <div className="lg:col-span-9 space-y-8">
            {loading ? (
              <CarGridSkeleton count={6} />
            ) : cars.length === 0 ? (
              <EmptyState
                title="No matching vehicles found"
                description="Try widening your budget range, clearing a filter, or switching cities to see more approved cars."
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C] transition-colors"
                  >
                    Reset All Filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {cars.map((car, idx) => (
                    <CarCard key={car.id} car={car} index={idx} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#101820] disabled:opacity-40 hover:border-[#101820]"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-sm font-semibold text-[#737373] tabular-nums">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#101820] disabled:opacity-40 hover:border-[#101820]"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        onChange={updateFilters}
        onReset={resetFilters}
        availableModels={availableModels}
        availableLocations={locationsList}
        resultCount={total}
      />
    </div>
  );
}

