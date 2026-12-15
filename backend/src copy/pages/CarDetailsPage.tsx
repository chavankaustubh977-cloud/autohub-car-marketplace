import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Heart,
  GitCompareArrows,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  Calendar,
  UserCheck,
  Palette,
  Flag,
  Send,
  CheckCircle2,
  Phone,
  Sparkles,
  ChevronDown,
  Eye,
} from 'lucide-react';
import type { Car, PriceEstimate } from '@/types';
import { apiRequest } from '@/lib/api';
import { formatKm, formatLakhs, formatINR, formatRelativeDate } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useCompare } from '@/context/CompareContext';
import { useToast } from '@/context/ToastContext';
import { ImageGallery } from '@/components/ImageGallery';
import { PriceDisplay } from '@/components/ui/PriceDisplay';
import { CarCard } from '@/components/CarCard';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';

type DetailTab = 'overview' | 'specs' | 'valuation';

export function CarDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();

  const [car, setCar] = useState<Car | null>(null);
  const [similarCars, setSimilarCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [specsExpanded, setSpecsExpanded] = useState(true);
  const [aiEstimate, setAiEstimate] = useState<PriceEstimate | null>(null);

  // Enquiry Form
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sendingEnquiry, setSendingEnquiry] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);

  // Report Modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate specifications');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (user) {
      setBuyerName((v) => v || user.name);
      setBuyerEmail((v) => v || user.email);
      setBuyerPhone((v) => v || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    setEnquirySent(false);

    apiRequest<{ car: Car; similarCars: Car[] }>(`/api/cars/${id}`)
      .then((res) => {
        setCar(res.car);
        setSimilarCars(res.similarCars || []);
        setMessage(
          `Hi ${res.car.sellerName.split(' ')[0]}, I'm interested in your ${res.car.year} ${res.car.brand} ${res.car.model} listed on AutoHub. Is it available for inspection?`
        );
        return apiRequest<PriceEstimate>('/api/ai/estimate-price', {
          method: 'POST',
          body: JSON.stringify({
            brand: res.car.brand,
            model: res.car.model,
            year: res.car.year,
            kmDriven: res.car.kmDriven,
            fuelType: res.car.fuelType,
            transmission: res.car.transmission,
            ownership: res.car.ownership,
          }),
        }).then(setAiEstimate);
      })
      .catch((err) => setError(err.message || 'Could not load vehicle details.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;
    setSendingEnquiry(true);
    try {
      await apiRequest('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          carId: car.id,
          buyerName,
          buyerEmail,
          buyerPhone,
          message,
        }),
      });
      setEnquirySent(true);
      showToast('Enquiry sent to the seller!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to send enquiry.', 'error');
    } finally {
      setSendingEnquiry(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;
    if (!user) {
      showToast('Please sign in to submit a listing report.', 'info');
      navigate('/auth');
      return;
    }
    setSubmittingReport(true);
    try {
      await apiRequest('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          carId: car.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      setReportOpen(false);
      setReportDetails('');
      showToast('Report submitted to AutoHub moderation.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to submit report.', 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-pulse space-y-6">
          <div className="h-5 w-64 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 aspect-[16/10] bg-slate-200 rounded-2xl" />
            <div className="lg:col-span-5 h-96 bg-white border border-[#E5E7EB] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-32 pb-20 px-4">
        <EmptyState
          title="Vehicle Not Found"
          description={error || 'This listing may have been removed or is awaiting moderation.'}
          action={
            <Link
              to="/explore"
              className="inline-flex rounded-xl bg-[#101820] px-5 py-2.5 text-sm font-bold text-white"
            >
              Browse Approved Cars
            </Link>
          }
        />
      </div>
    );
  }

  const wishlisted = isWishlisted(car.id);
  const inCompare = isInCompare(car.id);

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#737373]">
          <Link to="/" className="hover:text-[#101820] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/explore" className="hover:text-[#101820] transition-colors">
            Explore Cars
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            to={`/explore?brand=${encodeURIComponent(car.brand)}`}
            className="hover:text-[#101820] transition-colors"
          >
            {car.brand}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-[#101820]">
            {car.year} {car.model}
          </span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Gallery + Tabs */}
          <div className="lg:col-span-7 space-y-6">
            <ImageGallery
              images={car.images}
              altTitle={`${car.year} ${car.brand} ${car.model} ${car.variant}`}
            />

            {/* Quick Key Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Year', value: String(car.year), icon: <Calendar className="w-4 h-4 text-[#F97316]" /> },
                { label: 'Driven', value: formatKm(car.kmDriven), icon: <Gauge className="w-4 h-4 text-[#F97316]" /> },
                { label: 'Fuel', value: car.fuelType, icon: <Fuel className="w-4 h-4 text-[#F97316]" /> },
                { label: 'Gearbox', value: car.transmission, icon: <Settings2 className="w-4 h-4 text-[#F97316]" /> },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#E5E7EB] bg-white p-4 flex items-center gap-3"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F8FA]">
                    {item.icon}
                  </span>
                  <div>
                    <span className="block text-[11px] font-medium text-[#737373]">{item.label}</span>
                    <span className="text-sm font-bold text-[#101820] tabular-nums">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Animated Tabs Section */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
              <div className="flex border-b border-[#E5E7EB] bg-[#F7F8FA]/60 px-4 pt-3 gap-2 overflow-x-auto">
                {[
                  { id: 'overview', label: 'Overview & Highlights' },
                  { id: 'specs', label: 'Full Specifications' },
                  { id: 'valuation', label: 'AI Market Estimate' },
                ].map((t) => {
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as DetailTab)}
                      className={`relative px-4 py-2.5 text-sm font-bold whitespace-nowrap transition-colors ${
                        active ? 'text-[#101820]' : 'text-[#737373] hover:text-[#101820]'
                      }`}
                    >
                      <span>{t.label}</span>
                      {active && (
                        <motion.span
                          layoutId="detail-tab-indicator"
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-[#F97316]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'overview' && (
                    <motion.div
                      key="overview"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div>
                        <h2 className="text-base font-bold text-[#101820]">Seller Description</h2>
                        <p className="mt-2 text-sm text-[#171717] leading-relaxed whitespace-pre-line">
                          {car.description}
                        </p>
                      </div>

                      {car.features.length > 0 && (
                        <div>
                          <h3 className="text-sm font-bold text-[#101820] mb-3">Key Equipment & Features</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {car.features.map((feat) => (
                              <div
                                key={feat}
                                className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-xs font-semibold text-[#101820]"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#F97316] shrink-0" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'specs' && (
                    <motion.div
                      key="specs"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <button
                        type="button"
                        onClick={() => setSpecsExpanded((v) => !v)}
                        className="flex w-full items-center justify-between text-left font-bold text-sm text-[#101820]"
                      >
                        <span>Technical & Registration Details</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${specsExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {specsExpanded && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          {[
                            ['Brand & Model', `${car.brand} ${car.model}`],
                            ['Variant', car.variant],
                            ['Manufacturing Year', String(car.year)],
                            ['Body Style', car.bodyType],
                            ['Ownership', car.ownership],
                            ['Registration City', car.location],
                            ['Exterior Color', car.color],
                            ['Engine Displacement', `${car.engineCc} cc`],
                            ['Peak Power', `${car.powerBhp} bhp`],
                            ['Seating Capacity', `${car.seats} Seats`],
                          ].map(([k, v]) => (
                            <div
                              key={k}
                              className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-4 py-3"
                            >
                              <span className="text-xs font-medium text-[#737373]">{k}</span>
                              <span className="font-bold text-[#101820] text-xs sm:text-sm">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'valuation' && (
                    <motion.div
                      key="valuation"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      {aiEstimate ? (
                        <>
                          <div className="rounded-xl bg-[#101820] text-white p-5 flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F97316]">
                                <Sparkles className="w-3.5 h-3.5" />
                                AI Market Value Estimate
                              </span>
                              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                                {formatLakhs(aiEstimate.minPrice)} – {formatLakhs(aiEstimate.maxPrice)}
                              </p>
                              <p className="text-xs text-white/65 mt-0.5">
                                Midpoint: {formatLakhs(aiEstimate.estimatedPrice)} · Seller asking: {formatLakhs(car.price)}
                              </p>
                            </div>
                            <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold">
                              {aiEstimate.confidence} Confidence
                            </span>
                          </div>
                          <p className="text-xs text-[#737373] leading-relaxed">{aiEstimate.disclaimer}</p>
                        </>
                      ) : (
                        <p className="text-sm text-[#737373]">Loading valuation benchmark...</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Price, Actions, Seller & Enquiry Form */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F97316]">
                    <span>{car.brand}</span>
                    <span>·</span>
                    <span>{car.bodyType}</span>
                  </div>
                  <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101820]">
                    {car.year} {car.brand} {car.model}
                  </h1>
                  <p className="text-sm font-medium text-[#737373] mt-0.5">{car.variant}</p>
                </div>

                {car.status !== 'APPROVED' && (
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                    {car.status}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4 border-y border-[#E5E7EB] py-4">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#737373] mb-1">
                    Asking Price
                  </span>
                  <PriceDisplay price={car.price} size="lg" showFullInr />
                </div>
                <div className="flex items-center gap-2 text-xs text-[#737373]">
                  <Eye className="w-4 h-4" />
                  <span className="tabular-nums">{car.views} views</span>
                  <span>·</span>
                  <span>Listed {formatRelativeDate(car.createdAt)}</span>
                </div>
              </div>

              {/* Meta Pills */}
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-[#101820]">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] px-3 py-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#F97316]" />
                  {car.ownership}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] px-3 py-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                  {car.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] px-3 py-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#F97316]" />
                  {car.color}
                </span>
              </div>

              {/* Wishlist + Compare + Report Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    if (!user) {
                      await toggleWishlist(car.id);
                      navigate('/auth');
                      return;
                    }
                    await toggleWishlist(car.id);
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98] ${
                    wishlisted
                      ? 'border-[#F97316] bg-[#F97316] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#101820] hover:border-[#101820]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                  <span>{wishlisted ? 'Saved' : 'Save to Wishlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(car)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98] ${
                    inCompare
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#E5E7EB] bg-white text-[#101820] hover:border-[#101820]'
                  }`}
                >
                  <GitCompareArrows className="w-4 h-4" />
                  <span>{inCompare ? 'In Compare' : 'Compare'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-[#737373]">
                <span>
                  Seller: <strong className="text-[#101820]">{car.sellerName}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 text-[#737373] hover:text-red-600 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report listing</span>
                </button>
              </div>
            </div>

            {/* Contact Seller Card */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#101820]">Contact Seller</h2>
                  <p className="text-xs text-[#737373]">
                    Direct enquiry to {car.sellerName} · {car.location}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] px-3 py-1.5 text-xs font-bold text-[#101820]">
                  <Phone className="w-3.5 h-3.5 text-[#F97316]" />
                  {car.sellerPhone}
                </span>
              </div>

              {enquirySent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-2"
                >
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-emerald-950">Enquiry Delivered</h3>
                  <p className="text-xs text-emerald-800">
                    Your message has been saved and shared with {car.sellerName}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquirySent(false)}
                    className="mt-2 text-xs font-bold text-emerald-700 underline"
                  >
                    Send another note
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#737373] mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] mb-1">Email</label>
                      <input
                        type="email"
                        required
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#737373] mb-1">Phone</label>
                      <input
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="+91 98..."
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#737373] mb-1">Message</label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={sendingEnquiry}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 hover:bg-[#EA580C] transition-colors disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sendingEnquiry ? 'Sending...' : 'Send Enquiry to Seller'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Similar Cars */}
        {similarCars.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-[#101820]">Similar Vehicles</h2>
                <p className="text-sm text-[#737373]">More approved {car.bodyType}s and {car.brand} options.</p>
              </div>
              <Link to="/explore" className="text-sm font-bold text-[#F97316] hover:underline">
                Explore All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarCars.slice(0, 3).map((sim, idx) => (
                <CarCard key={sim.id} car={sim} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report This Listing"
        subtitle="Flag misleading details or inappropriate photos for admin moderation."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1.5">Reason</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
            >
              <option>Inaccurate specifications</option>
              <option>Suspicious pricing or duplicate</option>
              <option>Unrelated or misleading photos</option>
              <option>Seller unresponsive / vehicle sold</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1.5">Additional Details</label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Share any context for the moderation team..."
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm focus:border-[#F97316] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#737373]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReport}
              className="rounded-xl bg-[#101820] px-5 py-2 text-sm font-bold text-white hover:bg-[#F97316] transition-colors"
            >
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

