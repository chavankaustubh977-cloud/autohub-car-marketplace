import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  X,
  Sparkles,
  CheckCircle2,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { apiRequest, uploadImagesWithProgress } from '@/lib/api';
import {
  POPULAR_BRANDS,
  FUEL_TYPES,
  TRANSMISSIONS,
  BODY_TYPES,
  OWNERSHIP_OPTIONS,
  CITIES,
  formatLakhs,
  formatKm,
} from '@/lib/format';
import type { PriceEstimate, Car } from '@/types';
import { EmptyState } from '@/components/ui/EmptyState';

const STEPS = [
  'Vehicle Information',
  'Specifications',
  'Pricing',
  'Upload Photos',
  'Seller Information',
  'Review & Submit',
];

const FEATURE_OPTIONS = [
  'Panoramic Sunroof',
  'ADAS Level 2',
  '360-Degree Camera',
  'Ventilated Front Seats',
  'Wireless Apple CarPlay',
  'Digital Cockpit',
  'Cruise Control',
  '6 Airbags',
  'Leather Upholstery',
  'Push Button Start',
];

export function SellCarPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState('');
  const [submittedCar, setSubmittedCar] = useState<Car | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields
  const [brand, setBrand] = useState('Hyundai');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [year, setYear] = useState(2022);
  const [bodyType, setBodyType] = useState('SUV');

  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Automatic');
  const [kmDriven, setKmDriven] = useState(24000);
  const [ownership, setOwnership] = useState('1st Owner');
  const [location, setLocation] = useState('Bengaluru');
  const [color, setColor] = useState('Pearl White');
  const [engineCc, setEngineCc] = useState(1497);
  const [powerBhp, setPowerBhp] = useState(115);
  const [seats, setSeats] = useState(5);
  const [features, setFeatures] = useState<string[]>(['Cruise Control', '6 Airbags']);
  const [description, setDescription] = useState('');

  const [price, setPrice] = useState(1350000);
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);

  const [images, setImages] = useState<string[]>([]);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');

  useEffect(() => {
    if (user) {
      setSellerName((v) => v || user.name);
      setSellerPhone((v) => v || user.phone || '');
      if (user.city) setLocation(user.city);
    }
  }, [user]);

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const fetchEstimate = async () => {
    if (!brand || !model.trim()) {
      showToast('Enter brand and model first to estimate fair price.', 'info');
      return;
    }
    setEstimating(true);
    try {
      const res = await apiRequest<PriceEstimate>('/api/ai/estimate-price', {
        method: 'POST',
        body: JSON.stringify({
          brand,
          model,
          year,
          kmDriven,
          fuelType,
          transmission,
          ownership,
        }),
      });
      setEstimate(res);
    } finally {
      setEstimating(false);
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).slice(0, 8 - images.length);
    if (files.length === 0) {
      showToast('Maximum 8 photos allowed per listing.', 'info');
      return;
    }
    setUploading(true);
    setUploadPct(10);
    setStepError('');
    try {
      const res = await uploadImagesWithProgress(files, setUploadPct);
      setImages((prev) => [...prev, ...res.urls]);
      showToast(`${res.urls.length} photo(s) uploaded.`, 'success');
    } catch (err: unknown) {
      setStepError(err instanceof Error ? err.message : 'Failed to upload photos.');
    } finally {
      setUploading(false);
      setTimeout(() => setUploadPct(0), 600);
    }
  };

  const validateCurrentStep = (): boolean => {
    setStepError('');
    if (step === 0) {
      if (!brand.trim() || !model.trim() || !variant.trim()) {
        setStepError('Please enter the brand, model, and variant.');
        return false;
      }
      if (year < 1995 || year > new Date().getFullYear() + 1) {
        setStepError('Please enter a valid manufacturing year.');
        return false;
      }
    } else if (step === 1) {
      if (kmDriven < 0) {
        setStepError('Kilometres driven cannot be negative.');
        return false;
      }
      if (!location.trim() || !color.trim() || description.trim().length < 20) {
        setStepError('Please enter registration city, exterior color, and a description (at least 20 characters).');
        return false;
      }
    } else if (step === 2) {
      if (!price || price < 50000) {
        setStepError('Asking price must be at least ₹50,000.');
        return false;
      }
    } else if (step === 3) {
      if (images.length === 0) {
        setStepError('Please upload at least one clear photograph of your car.');
        return false;
      }
    } else if (step === 4) {
      if (!sellerName.trim() || sellerPhone.trim().length < 7) {
        setStepError('Please provide your name and a valid contact phone number.');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    }
  };

  const handleSubmitListing = async () => {
    if (!validateCurrentStep()) return;
    setSubmitting(true);
    setStepError('');
    try {
      const res = await apiRequest<{ car: Car }>('/api/cars', {
        method: 'POST',
        body: JSON.stringify({
          brand,
          model,
          variant,
          year,
          bodyType,
          fuelType,
          transmission,
          kmDriven,
          ownership,
          location,
          color,
          engineCc,
          powerBhp,
          seats,
          features,
          description,
          price,
          images,
          sellerName,
          sellerPhone,
        }),
      });
      setSubmittedCar(res.car);
      showToast('Listing submitted for moderation!', 'success');
    } catch (err: unknown) {
      setStepError(err instanceof Error ? err.message : 'Could not submit listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-32 pb-20 px-4">
        <EmptyState
          icon={<Lock className="w-7 h-7 text-[#F97316]" />}
          title="Sign in to sell your car"
          description="Only authenticated members can create vehicle listings on AutoHub. Sign in or create a free account in seconds."
          action={
            <button
              type="button"
              onClick={() => navigate('/auth?redirect=/sell')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white"
            >
              <span>Login / Register to Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          }
        />
      </div>
    );
  }

  if (submittedCar) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20 px-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg w-full rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center shadow-xl"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
          >
            <CheckCircle2 className="w-9 h-9" />
          </motion.div>
          <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            STATUS: {submittedCar.status} MODERATION
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#101820]">
            Listing Submitted Successfully
          </h1>
          <p className="mt-2 text-sm text-[#737373] leading-relaxed">
            Your <strong>{submittedCar.year} {submittedCar.brand} {submittedCar.model}</strong> has been saved and queued for admin review. Once approved, it will appear publicly across AutoHub search.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/dashboard"
              className="rounded-xl bg-[#101820] px-5 py-3 text-sm font-bold text-white hover:bg-[#F97316] transition-colors"
            >
              Manage in Dashboard
            </Link>
            <Link
              to="/explore"
              className="rounded-xl border border-[#E5E7EB] px-5 py-3 text-sm font-bold text-[#101820] hover:border-[#101820]"
            >
              Browse Marketplace
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#101820] focus:border-[#F97316] focus:bg-white focus:outline-none';

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
            6-Step Listing Studio
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
            Sell Your Car on AutoHub
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            New listings begin in <strong className="text-[#101820]">PENDING</strong> status and go live right after admin moderation.
          </p>
        </div>

        {/* Step Progress Indicator */}
        <div className="mb-8 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            {STEPS.map((label, idx) => {
              const done = idx < step;
              const current = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => idx < step && setStep(idx)}
                  disabled={idx > step}
                  className="flex items-center gap-2 shrink-0 text-left disabled:cursor-default"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : current
                        ? 'bg-[#F97316] text-white'
                        : 'bg-[#F7F8FA] text-[#737373] border border-[#E5E7EB]'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : idx + 1}
                  </span>
                  <span
                    className={`text-xs font-bold hidden md:inline ${
                      current ? 'text-[#101820]' : 'text-[#737373]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[#F7F8FA] overflow-hidden">
            <motion.div
              className="h-full bg-[#F97316]"
              animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-xs">
          {stepError && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{stepError}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              {step === 0 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">1. Vehicle Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Brand</label>
                      <select value={brand} onChange={(e) => setBrand(e.target.value)} className={inputClass}>
                        {POPULAR_BRANDS.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Model</label>
                      <input
                        type="text"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder="e.g. Creta, City, XUV700"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Variant / Trim</label>
                      <input
                        type="text"
                        value={variant}
                        onChange={(e) => setVariant(e.target.value)}
                        placeholder="e.g. SX(O) Turbo DCT"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Manufacturing Year</label>
                      <input
                        type="number"
                        min={1995}
                        max={2027}
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Body Style</label>
                      <select value={bodyType} onChange={(e) => setBodyType(e.target.value)} className={inputClass}>
                        {BODY_TYPES.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">2. Specifications & Condition</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Fuel Type</label>
                      <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className={inputClass}>
                        {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Transmission</label>
                      <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className={inputClass}>
                        {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Kilometres Driven</label>
                      <input type="number" min={0} value={kmDriven} onChange={(e) => setKmDriven(Number(e.target.value))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Ownership</label>
                      <select value={ownership} onChange={(e) => setOwnership(e.target.value)} className={inputClass}>
                        {OWNERSHIP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Registration City</label>
                      <select value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass}>
                        {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Exterior Color</label>
                      <input type="text" value={color} onChange={(e) => setColor(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Engine (cc)</label>
                      <input type="number" value={engineCc} onChange={(e) => setEngineCc(Number(e.target.value))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Power (bhp)</label>
                      <input type="number" value={powerBhp} onChange={(e) => setPowerBhp(Number(e.target.value))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Seats</label>
                      <input type="number" min={2} max={9} value={seats} onChange={(e) => setSeats(Number(e.target.value))} className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-2">Features</label>
                    <div className="flex flex-wrap gap-2">
                      {FEATURE_OPTIONS.map((f) => {
                        const active = features.includes(f);
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => toggleFeature(f)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-[#101820] bg-[#101820] text-white'
                                : 'border-[#E5E7EB] bg-[#F7F8FA] text-[#171717]'
                            }`}
                          >
                            {f}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1.5">Vehicle Description</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe service history, tyre condition, insurance validity, and accessories..."
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">3. Asking Price</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">
                        Asking Price (INR)
                      </label>
                      <input
                        type="number"
                        step={5000}
                        min={50000}
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        className={`${inputClass} text-lg font-extrabold tabular-nums`}
                      />
                      <p className="mt-2 text-sm font-bold text-[#F97316] tabular-nums">
                        Formatted: {formatLakhs(price)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E5E7EB] bg-[#101820] text-white p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F97316]">
                          <Sparkles className="w-3.5 h-3.5" />
                          AI Price Guidance
                        </span>
                        <button
                          type="button"
                          onClick={fetchEstimate}
                          disabled={estimating}
                          className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold hover:bg-[#F97316] transition-colors"
                        >
                          {estimating ? 'Calculating...' : 'Estimate Value'}
                        </button>
                      </div>
                      {estimate ? (
                        <div>
                          <p className="text-xl font-extrabold tabular-nums">
                            {formatLakhs(estimate.minPrice)} – {formatLakhs(estimate.maxPrice)}
                          </p>
                          <p className="text-xs text-white/65 mt-1">
                            Midpoint estimate: {formatLakhs(estimate.estimatedPrice)} ({estimate.confidence})
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-white/65">
                          Click Estimate Value to compute a market benchmark for your {year} {brand} {model || 'car'}.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">4. Upload Vehicle Photographs</h2>
                  <p className="text-xs text-[#737373]">
                    Upload real photographs of your car (JPG, PNG, or WebP, max 5MB each, up to 8 images).
                  </p>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      handleFiles(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
                      dragActive
                        ? 'border-[#F97316] bg-[#F97316]/5'
                        : 'border-[#E5E7EB] bg-[#F7F8FA] hover:border-[#101820]/40'
                    }`}
                  >
                    <UploadCloud className="w-10 h-10 text-[#F97316] mx-auto mb-3" />
                    <p className="text-sm font-bold text-[#101820]">
                      Drag and drop car photos here, or click to browse
                    </p>
                    <p className="text-xs text-[#737373] mt-1">
                      Include exterior front, rear, side profile, and interior views.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => handleFiles(e.target.files)}
                      className="hidden"
                    />
                  </div>

                  {uploading && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#101820]">
                        <span>Uploading to server...</span>
                        <span className="tabular-nums">{uploadPct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F7F8FA] overflow-hidden">
                        <div className="h-full bg-[#F97316] transition-all" style={{ width: `${uploadPct}%` }} />
                      </div>
                    </div>
                  )}

                  {images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {images.map((url, idx) => (
                        <div key={url} className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E5E7EB]">
                          <img src={url} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
                          {idx === 0 && (
                            <span className="absolute bottom-1.5 left-1.5 rounded bg-[#101820]/80 px-2 py-0.5 text-[10px] font-bold text-white">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Remove image"
                            className="absolute top-1.5 right-1.5 rounded-full bg-[#101820]/80 p-1 text-white hover:bg-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === 4 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">5. Seller Contact Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Seller Name</label>
                      <input type="text" value={sellerName} onChange={(e) => setSellerName(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1.5">Contact Phone</label>
                      <input type="tel" value={sellerPhone} onChange={(e) => setSellerPhone(e.target.value)} placeholder="+91 98..." className={inputClass} />
                    </div>
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <h2 className="text-lg font-extrabold text-[#101820]">6. Review & Submit Listing</h2>
                  <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {images[0] && (
                        <img src={images[0]} alt={model} className="w-full sm:w-44 h-32 rounded-xl object-cover" />
                      )}
                      <div className="space-y-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                          {year} · {brand} · {bodyType}
                        </span>
                        <h3 className="text-xl font-extrabold text-[#101820]">
                          {brand} {model} {variant}
                        </h3>
                        <p className="text-sm text-[#737373]">
                          {formatKm(kmDriven)} · {fuelType} · {transmission} · {ownership} · {location}
                        </p>
                        <p className="text-2xl font-extrabold text-[#101820] tabular-nums pt-1">
                          {formatLakhs(price)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#737373] border-t border-[#E5E7EB] pt-3">
                      {description}
                    </p>
                    <p className="text-xs font-semibold text-[#101820]">
                      Seller: {sellerName} ({sellerPhone}) · {images.length} photo(s) attached
                    </p>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Footer */}
          <div className="mt-8 pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setStepError('');
                setStep((s) => Math.max(0, s - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm font-bold text-[#101820] disabled:opacity-40 hover:border-[#101820]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#101820] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#F97316] transition-colors"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitListing}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 hover:bg-[#EA580C] transition-colors disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting...' : 'Submit for Approval'}</span>
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

