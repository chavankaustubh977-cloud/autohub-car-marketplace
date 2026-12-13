import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Plus, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Car, CarsListResponse } from '@/types';
import { apiRequest } from '@/lib/api';
import { useCompare } from '@/context/CompareContext';
import { formatKm, formatLakhs, formatINR } from '@/lib/format';
import { EmptyState } from '@/components/ui/EmptyState';

export function ComparePage() {
  const { compareCars, addToCompare, removeFromCompare, clearCompare } = useCompare();
  const [allCars, setAllCars] = useState<Car[]>([]);
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    apiRequest<CarsListResponse>('/api/cars?limit=24')
      .then((res) => setAllCars(res.cars || []))
      .catch(() => {});
  }, []);

  const availableToAdd = allCars.filter((c) => !compareCars.some((sel) => sel.id === c.id));

  const handleAdd = (carId: string) => {
    const found = allCars.find((c) => c.id === carId);
    if (found) {
      addToCompare(found);
      setSelectedId('');
    }
  };

  const lowestPrice =
    compareCars.length > 1 ? Math.min(...compareCars.map((c) => c.price)) : null;
  const lowestKm =
    compareCars.length > 1 ? Math.min(...compareCars.map((c) => c.kmDriven)) : null;
  const highestPower =
    compareCars.length > 1 ? Math.max(...compareCars.map((c) => c.powerBhp)) : null;

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Side-by-Side Analysis
            </span>
            <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
              Compare Vehicles
            </h1>
            <p className="mt-1 text-sm text-[#737373]">
              Select up to 3 approved cars to contrast pricing, mechanical specs, ownership, and equipment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compareCars.length < 3 && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Add vehicle to compare"
                  value={selectedId}
                  onChange={(e) => handleAdd(e.target.value)}
                  className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm font-medium text-[#101820] focus:border-[#F97316] focus:outline-none"
                >
                  <option value="">+ Add vehicle to compare</option>
                  {availableToAdd.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.year} {c.brand} {c.model} ({formatLakhs(c.price)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {compareCars.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-bold text-[#737373] hover:text-[#101820]"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {compareCars.length === 0 ? (
          <div className="space-y-8">
            <EmptyState
              icon={<GitCompareArrows className="w-7 h-7 text-[#F97316]" />}
              title="No vehicles selected yet"
              description="Use the dropdown above or click the Compare icon on any vehicle card to start a side-by-side comparison."
              action={
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white"
                >
                  <span>Browse Vehicles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              }
            />

            {allCars.length >= 2 && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#737373] mb-4">
                  Quick Popular Pairs
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      addToCompare(allCars[0]);
                      addToCompare(allCars[1]);
                    }}
                    className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 text-left hover:border-[#F97316] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#101820]">
                        {allCars[0].brand} {allCars[0].model} vs {allCars[1].brand} {allCars[1].model}
                      </p>
                      <p className="text-xs text-[#737373] mt-0.5">
                        {formatLakhs(allCars[0].price)} vs {formatLakhs(allCars[1].price)}
                      </p>
                    </div>
                    <Plus className="w-5 h-5 text-[#F97316]" />
                  </button>

                  {allCars.length >= 4 && (
                    <button
                      type="button"
                      onClick={() => {
                        addToCompare(allCars[2]);
                        addToCompare(allCars[3]);
                      }}
                      className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 text-left hover:border-[#F97316] transition-colors"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#101820]">
                          {allCars[2].brand} {allCars[2].model} vs {allCars[3].brand} {allCars[3].model}
                        </p>
                        <p className="text-xs text-[#737373] mt-0.5">
                          {formatLakhs(allCars[2].price)} vs {formatLakhs(allCars[3].price)}
                        </p>
                      </div>
                      <Plus className="w-5 h-5 text-[#F97316]" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB]">
                  <th className="w-48 p-5 align-top bg-[#F7F8FA] text-xs font-bold uppercase tracking-wider text-[#737373]">
                    Vehicle
                  </th>
                  {compareCars.map((car) => (
                    <th key={car.id} className="p-5 align-top relative border-l border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={() => removeFromCompare(car.id)}
                        aria-label={`Remove ${car.model}`}
                        className="absolute top-3 right-3 rounded-lg p-1.5 text-[#737373] hover:bg-[#F7F8FA] hover:text-[#101820]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <Link to={`/cars/${car.id}`} className="block group">
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 mb-3">
                          <img
                            src={car.images[0]}
                            alt={`${car.brand} ${car.model}`}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                          {car.year} · {car.brand}
                        </span>
                        <h3 className="text-base font-extrabold text-[#101820] group-hover:text-[#F97316] transition-colors">
                          {car.model}
                        </h3>
                        <p className="text-xs font-normal text-[#737373]">{car.variant}</p>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-sm">
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Asking Price</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB]">
                      <span className="text-lg font-extrabold text-[#101820] tabular-nums">
                        {formatLakhs(c.price)}
                      </span>
                      <span className="block text-xs text-[#737373] tabular-nums">{formatINR(c.price)}</span>
                      {lowestPrice === c.price && (
                        <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" /> Lowest Price
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Kilometres Driven</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB] font-semibold tabular-nums">
                      {formatKm(c.kmDriven)}
                      {lowestKm === c.kmDriven && (
                        <span className="ml-2 inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          Lowest Km
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Fuel & Gearbox</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB] font-medium">
                      {c.fuelType} · {c.transmission}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Engine & Power</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB] font-semibold tabular-nums">
                      {c.powerBhp} bhp · {c.engineCc} cc
                      {highestPower === c.powerBhp && (
                        <span className="ml-2 inline-flex rounded-md bg-[#F97316]/12 px-2 py-0.5 text-[11px] font-bold text-[#F97316]">
                          Most Powerful
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Body Style & Seats</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB]">
                      {c.bodyType} · {c.seats} Seats
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Ownership</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB]">{c.ownership}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Registration City</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB]">{c.location}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA] font-semibold text-[#737373]">Key Features</td>
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB] align-top">
                      <ul className="space-y-1 text-xs">
                        {c.features.slice(0, 5).map((f) => (
                          <li key={f} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 bg-[#F7F8FA]" />
                  {compareCars.map((c) => (
                    <td key={c.id} className="p-4 border-l border-[#E5E7EB]">
                      <Link
                        to={`/cars/${c.id}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#101820] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#F97316] transition-colors"
                      >
                        <span>View Full Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

