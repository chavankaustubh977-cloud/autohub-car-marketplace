import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import {
  ArrowRight,
  Search,
  GitCompareArrows,
  MessageSquare,
  FilePlus2,
  ShieldCheck,
  Handshake,
  Layers,
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  PlusCircle,
} from 'lucide-react';
import type { Car, CarsListResponse } from '@/types';
import { apiRequest } from '@/lib/api';
import { POPULAR_BRANDS } from '@/lib/format';
import { HeroSection } from '@/components/HeroSection';
import { BrandEmblem } from '@/components/BrandLogo';
import { CarCard } from '@/components/CarCard';
import { CarCarousel } from '@/components/CarCarousel';
import { AiFeaturesSection } from '@/components/AiFeaturesSection';
import { CarGridSkeleton } from '@/components/ui/LoadingSkeleton';
import {
  RevealHeading,
  RevealText,
  RevealCard,
  RevealImageMask,
  AnimatedCounter,
} from '@/components/Reveal';

const BUYER_STEPS = [
  {
    step: '01',
    title: 'Explore Cars',
    desc: 'Filter approved listings by brand, budget, city, transmission, and mileage with real-time database results.',
    icon: <Search className="w-5 h-5" />,
  },
  {
    step: '02',
    title: 'Compare Vehicles',
    desc: 'Place up to three shortlisted cars side-by-side to contrast specifications, ownership, and estimated value.',
    icon: <GitCompareArrows className="w-5 h-5" />,
  },
  {
    step: '03',
    title: 'Contact Sellers',
    desc: 'Send direct enquiries to sellers from the vehicle page and track conversations in your dashboard.',
    icon: <MessageSquare className="w-5 h-5" />,
  },
];

const SELLER_STEPS = [
  {
    step: '01',
    title: 'List Your Car',
    desc: 'Complete our guided 6-step submission with vehicle specifications, asking price, and real photographs.',
    icon: <FilePlus2 className="w-5 h-5" />,
  },
  {
    step: '02',
    title: 'Submit for Approval',
    desc: 'Every new listing enters a moderation queue where administrators review details and photos before publishing.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    step: '03',
    title: 'Connect With Buyers',
    desc: 'Manage buyer enquiries, update enquiry status, and mark your vehicle sold directly from your dashboard.',
    icon: <Handshake className="w-5 h-5" />,
  },
];

const WHY_PILLARS = [
  {
    title: 'Structured Vehicle Information',
    desc: 'Standardized specifications covering powertrain, ownership, odometer readings, and registration city on every listing.',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    title: 'Listing Moderation',
    desc: 'New seller submissions start in pending review so moderators check completeness and photo relevance before going live.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    title: 'Easy Seller Communication',
    desc: 'Integrated enquiry forms connect interested buyers directly to listing owners without third-party clutter.',
    icon: <MessageSquare className="w-5 h-5" />,
  },
  {
    title: 'Advanced Vehicle Discovery',
    desc: 'Multi-facet filtering, instant sorting, and natural-language search built directly atop live inventory records.',
    icon: <SlidersHorizontal className="w-5 h-5" />,
  },
  {
    title: 'Simple Selling Workflow',
    desc: 'Step-by-step guided listing creation with drag-and-drop photo uploads and inline price estimation guidance.',
    icon: <FilePlus2 className="w-5 h-5" />,
  },
  {
    title: 'Smart Recommendations',
    desc: 'Match scoring aligns active vehicles with your budget, preferred fuel type, gearbox, and saved wishlist history.',
    icon: <Sparkles className="w-5 h-5" />,
  },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Vikramaditya Rao',
    city: 'Bengaluru',
    car: 'Mahindra XUV700 AX7',
    rating: 5,
    quote:
      'Comparing two SUVs side-by-side made the decision effortless. Having the complete spec sheet and direct seller enquiry in one place saved days of back-and-forth.',
  },
  {
    name: 'Ananya Deshmukh',
    city: 'Pune',
    car: 'Maruti Suzuki Grand Vitara',
    rating: 5,
    quote:
      'The multi-step selling form was refreshingly straightforward. Once moderation approved my photos, I received two serious buyer enquiries within 48 hours.',
  },
  {
    name: 'Karan Malhotra',
    city: 'Mumbai',
    car: 'Volkswagen Virtus GT',
    rating: 5,
    quote:
      'Using the AI Price Estimator gave me a grounded benchmark before reaching out to the seller. Clean interface, zero visual noise, and genuine specs.',
  },
  {
    name: 'Meera Krishnan',
    city: 'Chennai',
    car: 'Hyundai Creta SX',
    rating: 5,
    quote:
      'The mobile filter drawer and wishlist made shortlisting automatic SUVs during my commute fast and pleasant. Everything feels intentional and trustworthy.',
  },
];

export function HomePage() {
  const [featuredCars, setFeaturedCars] = useState<Car[]>([]);
  const [recentCars, setRecentCars] = useState<Car[]>([]);
  const [brandCounts, setBrandCounts] = useState<Record<string, number>>({});
  const [stats, setStats] = useState({
    approvedListings: 8,
    brandsAvailable: 8,
    citiesCovered: 5,
    enquiriesCount: 1,
  });
  const [loading, setLoading] = useState(true);
  const [workflowTab, setWorkflowTab] = useState<'buyers' | 'sellers'>('buyers');
  const testimonialSwiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<CarsListResponse>('/api/cars?sort=recent&limit=12'),
      apiRequest<typeof stats>('/api/cars/stats'),
    ])
      .then(([carsRes, statsRes]) => {
        const all = carsRes.cars || [];
        const featured = all.filter((c) => c.featured);
        setFeaturedCars((featured.length >= 3 ? featured : all).slice(0, 6));
        setRecentCars(all.slice(0, 8));
        const counts: Record<string, number> = {};
        (carsRes.brandCounts || []).forEach((b) => {
          counts[b.brand.toLowerCase()] = b.count;
        });
        setBrandCounts(counts);
        if (statsRes) setStats(statsRes);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeSteps = workflowTab === 'buyers' ? BUYER_STEPS : SELLER_STEPS;

  return (
    <div className="bg-[#F7F8FA]">
      {/* 1. CINEMATIC HERO + VEHICLE SEARCH */}
      <HeroSection />

      {/* 2. POPULAR CAR BRANDS */}
      <section className="py-16 lg:py-20 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <RevealHeading>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                  Browse by Marque
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101820]">
                  Popular Car Brands
                </h2>
              </RevealHeading>
              <RevealText className="mt-1 text-sm text-[#737373]">
                Select a manufacturer to explore active approved listings.
              </RevealText>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#101820] hover:text-[#F97316] transition-colors"
            >
              <span>All Brands</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Horizontal scroll on mobile, clean grid on tablet/desktop */}
          <div className="flex md:grid md:grid-cols-4 lg:grid-cols-8 gap-3.5 overflow-x-auto pb-3 md:pb-0 snap-x snap-mandatory">
            {POPULAR_BRANDS.map((brand, idx) => {
              const count = brandCounts[brand.toLowerCase()] ?? 0;
              return (
                <RevealCard key={brand} index={idx} className="min-w-[144px] md:min-w-0 snap-start">
                  <Link
                    to={`/explore?brand=${encodeURIComponent(brand)}`}
                    className="group flex flex-col items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:border-[#101820] hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#101820] border border-[#E5E7EB] group-hover:bg-[#101820] group-hover:text-white group-hover:border-[#101820] transition-colors duration-300">
                      <BrandEmblem brand={brand} />
                    </div>
                    <span className="mt-3 text-sm font-bold text-[#101820] line-clamp-1">
                      {brand}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-[#737373] tabular-nums">
                      {count} {count === 1 ? 'listing' : 'listings'}
                    </span>
                  </Link>
                </RevealCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED VEHICLES */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <RevealHeading>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                  Curated Selection
                </span>
                <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820] uppercase">
                  DRIVEN BY CHOICE.
                </h2>
              </RevealHeading>
              <RevealText className="mt-2 text-base text-[#737373]">
                Explore cars selected for every kind of journey.
              </RevealText>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 self-start sm:self-end rounded-xl border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-bold text-[#101820] shadow-xs transition-all hover:border-[#101820] hover:bg-[#101820] hover:text-white"
            >
              <span>View All Cars</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <CarGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCars.map((car, idx) => (
                <CarCard key={car.id} car={car} index={idx} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. LIVE MARKETPLACE METRICS STRIP (Animated Viewport Counters) */}
      <section className="bg-[#18232D] text-white py-12 border-y border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-white">
              <AnimatedCounter value={stats.approvedListings} />
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/60">
              Approved Public Listings
            </p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#F97316]">
              <AnimatedCounter value={stats.brandsAvailable} />
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/60">
              Active Manufacturers
            </p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-white">
              <AnimatedCounter value={stats.citiesCovered} />
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/60">
              Cities Connected
            </p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-extrabold text-white">
              <AnimatedCounter value={stats.enquiriesCount} />
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/60">
              Buyer Enquiries Sent
            </p>
          </div>
        </div>
      </section>

      {/* 5. RECENTLY LISTED CARS (Swiper Carousel) */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <RevealHeading>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                Fresh on AutoHub
              </span>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
                Recently Listed Cars
              </h2>
            </RevealHeading>
            <RevealText className="mt-2 text-sm sm:text-base text-[#737373]">
              The latest approved vehicles submitted by sellers across India. Swipe or use controls to browse.
            </RevealText>
          </div>

          <div className="mt-4">
            <CarCarousel cars={recentCars} badgeLabel="New Listing" />
          </div>
        </div>
      </section>

      {/* 6. HOW AUTOHUB WORKS */}
      <section className="py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <RevealHeading>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                  Transparent Process
                </span>
                <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
                  How AutoHub Works
                </h2>
              </RevealHeading>
              <RevealText className="mt-2 text-sm sm:text-base text-[#737373] max-w-xl">
                Built around two clear workflows so both buyers and individual sellers move with confidence.
              </RevealText>
            </div>

            {/* Workflow Toggle */}
            <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-white p-1 self-start">
              <button
                type="button"
                onClick={() => setWorkflowTab('buyers')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  workflowTab === 'buyers'
                    ? 'bg-[#101820] text-white shadow-sm'
                    : 'text-[#737373] hover:text-[#101820]'
                }`}
              >
                For Buyers
              </button>
              <button
                type="button"
                onClick={() => setWorkflowTab('sellers')}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                  workflowTab === 'sellers'
                    ? 'bg-[#F97316] text-white shadow-sm'
                    : 'text-[#737373] hover:text-[#101820]'
                }`}
              >
                For Sellers
              </button>
            </div>
          </div>

          {/* Numbered Steps with Animated Connecting Line */}
          <div className="relative">
            <motion.div
              key={workflowTab}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="hidden md:block absolute top-11 left-[14%] right-[14%] h-0.5 origin-left bg-gradient-to-r from-[#F97316]/30 via-[#F97316] to-[#101820]/30"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              {activeSteps.map((s, idx) => (
                <motion.div
                  key={`${workflowTab}-${s.step}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                        workflowTab === 'buyers'
                          ? 'bg-[#101820] text-white group-hover:bg-[#F97316]'
                          : 'bg-[#F97316] text-white group-hover:bg-[#101820]'
                      }`}
                    >
                      {s.icon}
                    </span>
                    <span className="text-2xl font-extrabold text-[#E5E7EB] group-hover:text-[#F97316]/40 transition-colors tabular-nums">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#101820]">{s.title}</h3>
                  <p className="mt-2 text-sm text-[#737373] leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE AUTOHUB */}
      <section className="py-20 lg:py-24 bg-white border-t border-[#E5E7EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <RevealHeading>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                Platform Standards
              </span>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
                Why Choose AutoHub
              </h2>
            </RevealHeading>
            <RevealText className="mt-2 text-sm sm:text-base text-[#737373]">
              Every feature is designed for clarity, structured comparisons, and transparent moderation—without exaggerated promises.
            </RevealText>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_PILLARS.map((pillar, idx) => (
              <RevealCard key={pillar.title} index={idx}>
                <div className="h-full rounded-2xl border border-[#E5E7EB] bg-[#F7F8FA] p-6 transition-all duration-300 hover:bg-white hover:shadow-md hover:border-[#101820]/20">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#E5E7EB] text-[#F97316]">
                    {pillar.icon}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#101820]">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-[#737373] leading-relaxed">{pillar.desc}</p>
                </div>
              </RevealCard>
            ))}
          </div>
        </div>
      </section>

      {/* 8. AI-POWERED FEATURES (DARK SECTION) */}
      <AiFeaturesSection cars={recentCars} />

      {/* 9. TESTIMONIALS CAROUSEL (CLEARLY MARKED DEMO REVIEWS) */}
      <section className="py-20 lg:py-24 bg-[#F7F8FA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <RevealHeading>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E7EB] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F97316]" />
                  Illustrative Customer Stories (Demonstration Content)
                </span>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
                  Drivers Using AutoHub
                </h2>
              </RevealHeading>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => testimonialSwiperRef.current?.slidePrev()}
                aria-label="Previous testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] hover:bg-[#101820] hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => testimonialSwiperRef.current?.slideNext()}
                aria-label="Next testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] hover:bg-[#101820] hover:text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <Swiper
            modules={[Navigation, A11y]}
            onSwiper={(s) => {
              testimonialSwiperRef.current = s;
            }}
            spaceBetween={24}
            slidesPerView={1.08}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
          >
            {DEMO_TESTIMONIALS.map((t) => (
              <SwiperSlide key={t.name} className="!h-auto pb-2">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs">
                  <div>
                    <div className="flex items-center gap-1 text-[#F97316]">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm text-[#171717] leading-relaxed">“{t.quote}”</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E5E7EB] flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#101820] text-xs font-bold text-white">
                      {t.name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#101820]">{t.name}</p>
                      <p className="text-xs text-[#737373]">
                        {t.car} · {t.city}
                      </p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* 10. FINAL CINEMATIC CTA */}
      <section className="relative overflow-hidden bg-[#101820] text-white py-24 lg:py-28">
        <RevealImageMask className="pointer-events-none absolute inset-0">
          <img
            src="/images/cta-car.jpg"
            alt="Luxury SUV driving along coastal highway at twilight"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101820] via-[#101820]/85 to-[#101820]/50" />
        </RevealImageMask>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <RevealHeading>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                Start Your Journey
              </span>
              <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight uppercase leading-tight">
                READY TO FIND YOUR NEXT CAR?
              </h2>
            </RevealHeading>
            <RevealText className="mt-4 text-base text-white/75">
              Explore curated listings backed by real vehicle specifications or submit your own car for moderation in minutes.
            </RevealText>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F97316]/25 hover:bg-[#EA580C] transition-all hover:-translate-y-0.5"
              >
                <span>Explore Cars</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white hover:text-[#101820] transition-all hover:-translate-y-0.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>List Your Car</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

