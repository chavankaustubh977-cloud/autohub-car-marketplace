import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Sparkles,
  GitCompareArrows,
  MessageSquareText,
  ArrowRight,
  Send,
  TrendingDown,
  CheckCircle2,
  Info,
} from 'lucide-react';
import type { Car, PriceEstimate } from '@/types';
import { apiRequest } from '@/lib/api';
import { POPULAR_BRANDS, FUEL_TYPES, TRANSMISSIONS, OWNERSHIP_OPTIONS, formatLakhs, formatKm } from '@/lib/format';
import { RevealHeading, RevealText } from './Reveal';

type AiTab = 'estimator' | 'recommendations' | 'compare' | 'assistant';

export function AiFeaturesSection({ cars }: { cars: Car[] }) {
  const [activeTab, setActiveTab] = useState<AiTab>('estimator');

  // 1. Price Estimator State
  const [estBrand, setEstBrand] = useState('Mahindra');
  const [estModel, setEstModel] = useState('XUV700');
  const [estYear, setEstYear] = useState(2023);
  const [estKm, setEstKm] = useState(20000);
  const [estFuel, setEstFuel] = useState('Diesel');
  const [estTrans, setEstTrans] = useState('Automatic');
  const [estOwner, setEstOwner] = useState('1st Owner');
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
  const [estLoading, setEstLoading] = useState(false);

  // 2. Smart Recommendations State
  const [recBudget, setRecBudget] = useState('2000000');
  const [recFuel, setRecFuel] = useState('All');
  const [recTrans, setRecTrans] = useState('All');
  const [recs, setRecs] = useState<Car[]>([]);
  const [recLoading, setRecLoading] = useState(false);

  // 4. AI Assistant State
  const [prompt, setPrompt] = useState('Automatic SUV under 20 lakhs in Bengaluru');
  const [assistantReply, setAssistantReply] = useState<{
    summary: string;
    detectedFilters: Record<string, string | number>;
    cars: Car[];
  } | null>(null);
  const [assistantLoading, setAssistantLoading] = useState(false);

  const runEstimate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setEstLoading(true);
    try {
      const data = await apiRequest<PriceEstimate>('/api/ai/estimate-price', {
        method: 'POST',
        body: JSON.stringify({
          brand: estBrand,
          model: estModel,
          year: estYear,
          kmDriven: estKm,
          fuelType: estFuel,
          transmission: estTrans,
          ownership: estOwner,
        }),
      });
      setEstimate(data);
    } finally {
      setEstLoading(false);
    }
  };

  const loadRecommendations = async () => {
    setRecLoading(true);
    try {
      const params = new URLSearchParams();
      if (recBudget) params.set('budgetMax', recBudget);
      if (recFuel !== 'All') params.set('fuelType', recFuel);
      if (recTrans !== 'All') params.set('transmission', recTrans);
      const data = await apiRequest<{ cars: Car[] }>(`/api/ai/recommendations?${params.toString()}`);
      setRecs(data.cars);
    } finally {
      setRecLoading(false);
    }
  };

  const runAssistant = async (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q) return;
    if (customPrompt) setPrompt(customPrompt);
    setAssistantLoading(true);
    try {
      const res = await apiRequest<{
        summary: string;
        detectedFilters: Record<string, string | number>;
        cars: Car[];
      }>('/api/ai/assistant', {
        method: 'POST',
        body: JSON.stringify({ prompt: q }),
      });
      setAssistantReply(res);
    } finally {
      setAssistantLoading(false);
    }
  };

  useEffect(() => {
    runEstimate();
    loadRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const TABS: Array<{ id: AiTab; label: string; icon: React.ReactNode; desc: string }> = [
    {
      id: 'estimator',
      label: 'AI Car Price Estimator',
      icon: <Calculator className="w-4 h-4" />,
      desc: 'Estimate fair value from live inventory comparables & depreciation curves.',
    },
    {
      id: 'recommendations',
      label: 'Smart Recommendations',
      icon: <Sparkles className="w-4 h-4" />,
      desc: 'Rank real listings by budget fit, usage efficiency, and powertrain match.',
    },
    {
      id: 'compare',
      label: 'Vehicle Comparison',
      icon: <GitCompareArrows className="w-4 h-4" />,
      desc: 'Contrast specifications, pricing, and value metrics side-by-side.',
    },
    {
      id: 'assistant',
      label: 'AI Car Assistant',
      icon: <MessageSquareText className="w-4 h-4" />,
      desc: 'Ask naturally to query live AutoHub inventory with transparent filters.',
    },
  ];

  // Build SVG path for depreciation chart
  const projection = estimate?.projection || [];
  const maxVal = Math.max(...projection.map((p) => p.value), 1);
  const minVal = Math.min(...projection.map((p) => p.value), 0) * 0.85;

  const comparePair = cars.slice(0, 2);

  return (
    <section className="relative bg-[#101820] text-white py-20 lg:py-28 overflow-hidden">
      {/* Subtle architectural dark-surface contrast accent */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <RevealHeading>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F97316]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F97316]">
                <Sparkles className="w-3.5 h-3.5" />
                AutoHub Intelligence
              </span>
              <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight uppercase">
                SMARTER DECISIONS.
                <br />
                <span className="text-[#F97316]">BETTER DRIVES.</span>
              </h2>
            </RevealHeading>
            <RevealText className="mt-3 max-w-2xl text-sm sm:text-base text-white/70">
              Every valuation, match score, and assistant query runs directly against live AutoHub database records—clearly distinguishing calculated estimates from seller asking prices.
            </RevealText>
          </div>
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 self-start lg:self-end rounded-xl border border-white/15 bg-[#18232D] px-4 py-2.5 text-xs font-bold text-white hover:border-[#F97316] hover:text-[#F97316] transition-colors"
          >
            <span>Open Full Comparison Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Feature Selector Cards */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-left rounded-2xl border p-5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                  active
                    ? 'bg-[#18232D] border-[#F97316] shadow-lg shadow-[#F97316]/10'
                    : 'bg-[#18232D]/50 border-white/10 hover:border-white/25 hover:bg-[#18232D]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                      active ? 'bg-[#F97316] text-white' : 'bg-white/10 text-[#F97316]'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  {active && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F97316]">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{tab.label}</h3>
                <p className="mt-1 text-xs text-white/65 leading-relaxed">{tab.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Active Interactive Workspace */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#18232D] p-5 sm:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'estimator' && (
              <motion.div
                key="estimator"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* Form */}
                <form onSubmit={runEstimate} className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">Configure Vehicle Specs</h3>
                    <span className="rounded-md bg-[#F97316]/15 px-2 py-0.5 text-[11px] font-bold text-[#F97316]">
                      ESTIMATE MODEL
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Brand</label>
                      <select
                        value={estBrand}
                        onChange={(e) => setEstBrand(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                      >
                        {POPULAR_BRANDS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Model</label>
                      <input
                        type="text"
                        value={estModel}
                        onChange={(e) => setEstModel(e.target.value)}
                        placeholder="e.g. XUV700, Virtus"
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Year</label>
                      <input
                        type="number"
                        min={2010}
                        max={2026}
                        value={estYear}
                        onChange={(e) => setEstYear(Number(e.target.value))}
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white tabular-nums focus:border-[#F97316] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Kilometres</label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={estKm}
                        onChange={(e) => setEstKm(Number(e.target.value))}
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white tabular-nums focus:border-[#F97316] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Fuel</label>
                      <select
                        value={estFuel}
                        onChange={(e) => setEstFuel(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                      >
                        {FUEL_TYPES.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-white/65 mb-1">Transmission</label>
                      <select
                        value={estTrans}
                        onChange={(e) => setEstTrans(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                      >
                        {TRANSMISSIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-white/65 mb-1">Ownership</label>
                    <select
                      value={estOwner}
                      onChange={(e) => setEstOwner(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#101820] px-3 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                    >
                      {OWNERSHIP_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={estLoading}
                    className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white transition-colors hover:bg-[#EA580C] disabled:opacity-60"
                  >
                    {estLoading ? 'Calculating Market Estimate...' : 'Calculate Estimated Market Value'}
                  </button>
                </form>

                {/* Results & Animated Depreciation Chart */}
                <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101820] p-5 sm:p-6">
                  {estimate && (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                            Estimated Fair Market Range (Clearly Marked Estimate)
                          </span>
                          <div className="mt-1 flex items-baseline gap-2.5">
                            <span className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                              {formatLakhs(estimate.estimatedPrice)}
                            </span>
                            <span className="text-sm font-semibold text-[#F97316] tabular-nums">
                              ({formatLakhs(estimate.minPrice)} – {formatLakhs(estimate.maxPrice)})
                            </span>
                          </div>
                        </div>
                        <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white">
                          Confidence: <span className="text-[#F97316]">{estimate.confidence}</span>
                        </span>
                      </div>

                      {/* Animated Value Projection Chart */}
                      <div className="my-5">
                        <div className="flex items-center justify-between text-xs text-white/65 mb-2">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <TrendingDown className="w-4 h-4 text-[#F97316]" />
                            Projected Value Curve (₹ Lakhs)
                          </span>
                          <span>Based on {estimate.comparablesCount} live DB comparable(s)</span>
                        </div>
                        <div className="h-36 w-full flex items-end gap-2 sm:gap-4 pt-4">
                          {projection.map((pt, i) => {
                            const pct = Math.max(
                              18,
                              Math.round(((pt.value - minVal) / Math.max(1, maxVal - minVal)) * 100)
                            );
                            return (
                              <div key={pt.year} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                                <span className="text-[11px] font-bold text-white/80 tabular-nums">
                                  {(pt.value / 100000).toFixed(1)}L
                                </span>
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: `${pct}%` }}
                                  transition={{ duration: 0.5, delay: i * 0.06 }}
                                  className={`w-full max-w-[44px] rounded-t-lg ${
                                    pt.year === estYear || i === 1
                                      ? 'bg-[#F97316]'
                                      : 'bg-white/20 hover:bg-white/35 transition-colors'
                                  }`}
                                />
                                <span className="text-[11px] text-white/55 tabular-nums">{pt.year}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Factor Breakdown */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {estimate.factors.map((f) => (
                          <div key={f.label} className="rounded-xl bg-[#18232D] px-3.5 py-2.5 border border-white/5">
                            <span className="block text-white/55">{f.label}</span>
                            <span className="mt-0.5 block font-semibold text-white">{f.impact}</span>
                          </div>
                        ))}
                      </div>

                      <p className="mt-4 flex items-start gap-2 text-[11px] text-white/50">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F97316]" />
                        <span>{estimate.disclaimer}</span>
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'recommendations' && (
              <motion.div
                key="recommendations"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-end gap-4 border-b border-white/10 pb-5">
                  <div>
                    <label className="block text-xs text-white/65 mb-1">Max Budget</label>
                    <select
                      value={recBudget}
                      onChange={(e) => setRecBudget(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#101820] px-3.5 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                    >
                      <option value="1500000">Up to ₹15 Lakh</option>
                      <option value="2000000">Up to ₹20 Lakh</option>
                      <option value="2500000">Up to ₹25 Lakh</option>
                      <option value="4000000">Up to ₹40 Lakh</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/65 mb-1">Fuel Preference</label>
                    <select
                      value={recFuel}
                      onChange={(e) => setRecFuel(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#101820] px-3.5 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                    >
                      <option value="All">Any Fuel</option>
                      {FUEL_TYPES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/65 mb-1">Transmission</label>
                    <select
                      value={recTrans}
                      onChange={(e) => setRecTrans(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#101820] px-3.5 py-2.5 text-sm text-white focus:border-[#F97316] focus:outline-none"
                    >
                      <option value="All">Any Transmission</option>
                      <option value="Automatic">Automatic / DCT / CVT</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={loadRecommendations}
                    disabled={recLoading}
                    className="rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C] transition-colors"
                  >
                    {recLoading ? 'Scoring...' : 'Update Matches'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recs.slice(0, 3).map((car) => (
                    <Link
                      key={car.id}
                      to={`/cars/${car.id}`}
                      className="group rounded-2xl border border-white/10 bg-[#101820] p-4 hover:border-[#F97316] transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="rounded-full bg-[#F97316]/15 px-2.5 py-1 text-xs font-bold text-[#F97316] tabular-nums">
                          {car.matchScore}% Match
                        </span>
                        <span className="text-xs text-white/60">{car.location}</span>
                      </div>
                      <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#18232D] mb-3">
                        <img
                          src={car.images[0]}
                          alt={`${car.brand} ${car.model}`}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h4 className="font-bold text-white group-hover:text-[#F97316] transition-colors">
                        {car.year} {car.brand} {car.model}
                      </h4>
                      <p className="text-xs text-white/60 mt-0.5">
                        {formatKm(car.kmDriven)} · {car.fuelType} · {car.transmission}
                      </p>
                      <p className="mt-2 text-lg font-extrabold text-white tabular-nums">
                        {formatLakhs(car.price)}
                      </p>
                      {car.matchReasons && car.matchReasons.length > 0 && (
                        <ul className="mt-3 space-y-1 border-t border-white/10 pt-2.5">
                          {car.matchReasons.map((r) => (
                            <li key={r} className="flex items-center gap-1.5 text-[11px] text-white/70">
                              <CheckCircle2 className="w-3 h-3 text-[#F97316] shrink-0" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'compare' && (
              <motion.div
                key="compare"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">Live Specification Comparison Preview</h3>
                    <p className="text-xs text-white/65">
                      Compare any 2 or 3 real database vehicles across price, powertrain, mileage, and features.
                    </p>
                  </div>
                  <Link
                    to="/compare"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors"
                  >
                    <span>Customize Vehicles to Compare</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {comparePair.length >= 2 ? (
                  <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#101820]">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="p-4 text-xs uppercase tracking-wider text-white/50">Specification</th>
                          {comparePair.map((c) => (
                            <th key={c.id} className="p-4">
                              <Link to={`/cars/${c.id}`} className="font-bold text-white hover:text-[#F97316]">
                                {c.year} {c.brand} {c.model}
                              </Link>
                              <p className="text-xs font-normal text-white/55">{c.variant}</p>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-xs sm:text-sm">
                        <tr>
                          <td className="p-3.5 text-white/60">Asking Price</td>
                          {comparePair.map((c) => (
                            <td key={c.id} className="p-3.5 font-bold text-[#F97316] tabular-nums">
                              {formatLakhs(c.price)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 text-white/60">Kilometres Driven</td>
                          {comparePair.map((c) => (
                            <td key={c.id} className="p-3.5 tabular-nums">{formatKm(c.kmDriven)}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 text-white/60">Powertrain</td>
                          {comparePair.map((c) => (
                            <td key={c.id} className="p-3.5">{c.fuelType} · {c.transmission}</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 text-white/60">Output</td>
                          {comparePair.map((c) => (
                            <td key={c.id} className="p-3.5 tabular-nums">{c.powerBhp} bhp · {c.engineCc} cc</td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3.5 text-white/60">Location</td>
                          {comparePair.map((c) => (
                            <td key={c.id} className="p-3.5">{c.location}</td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-white/70">Visit the Compare Cars studio to choose vehicles side-by-side.</p>
                )}
              </motion.div>
            )}

            {activeTab === 'assistant' && (
              <motion.div
                key="assistant"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runAssistant();
                  }}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask e.g. 'Automatic SUV under 20 lakhs in Bengaluru' or 'Hybrid under 18L'"
                    className="flex-1 rounded-xl border border-white/15 bg-[#101820] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#F97316] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={assistantLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white hover:bg-[#EA580C] transition-colors disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{assistantLoading ? 'Searching DB...' : 'Ask Assistant'}</span>
                  </button>
                </form>

                <div className="flex flex-wrap gap-2">
                  {[
                    'Automatic SUV under 20 lakhs in Bengaluru',
                    'Petrol DCT sedan under 17 lakhs',
                    'Hybrid SUV in Pune',
                    'Diesel automatic under 25 lakhs',
                  ].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => runAssistant(sample)}
                      className="rounded-full border border-white/15 bg-[#101820] px-3 py-1 text-xs text-white/80 hover:border-[#F97316] hover:text-white transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                {assistantReply && (
                  <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101820] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-white">{assistantReply.summary}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(assistantReply.detectedFilters).map(([k, v]) => (
                          <span
                            key={k}
                            className="rounded-md bg-[#F97316]/15 px-2 py-0.5 text-[11px] font-semibold text-[#F97316]"
                          >
                            {k}: {String(v)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {assistantReply.cars.slice(0, 3).map((car) => (
                        <Link
                          key={car.id}
                          to={`/cars/${car.id}`}
                          className="rounded-xl border border-white/10 bg-[#18232D] p-3.5 hover:border-[#F97316] transition-colors"
                        >
                          <div className="aspect-[16/10] rounded-lg overflow-hidden mb-2.5">
                            <img src={car.images[0]} alt={car.model} className="h-full w-full object-cover" />
                          </div>
                          <h4 className="font-bold text-sm text-white">
                            {car.year} {car.brand} {car.model}
                          </h4>
                          <p className="text-xs text-white/60">
                            {car.fuelType} · {car.transmission} · {car.location}
                          </p>
                          <p className="mt-1.5 font-extrabold text-[#F97316] tabular-nums">
                            {formatLakhs(car.price)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

