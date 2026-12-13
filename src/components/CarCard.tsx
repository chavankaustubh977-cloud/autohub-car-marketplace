import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Fuel,
  Gauge,
  Settings2,
  MapPin,
  ArrowRight,
  GitCompareArrows,
  Sparkles,
} from 'lucide-react';
import type { Car } from '@/types';
import { formatKm, formatLakhs, FALLBACK_CAR_IMAGE } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useCompare } from '@/context/CompareContext';

export function CarCard({
  car,
  index = 0,
  badgeLabel,
}: {
  car: Car;
  index?: number;
  badgeLabel?: string;
}) {
  const { user, isWishlisted, toggleWishlist } = useAuth();
  const { isInCompare, toggleCompare } = useCompare();
  const navigate = useNavigate();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [heartPulse, setHeartPulse] = useState(false);

  const wishlisted = isWishlisted(car.id);
  const inCompare = isInCompare(car.id);
  const primaryImg = !imgError && car.images[0] ? car.images[0] : FALLBACK_CAR_IMAGE;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      await toggleWishlist(car.id);
      navigate('/auth');
      return;
    }
    setHeartPulse(true);
    setTimeout(() => setHeartPulse(false), 380);
    await toggleWishlist(car.id);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(car);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.36), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_-12px_rgba(16,24,32,0.14)] focus-within:ring-2 focus-within:ring-[#F97316]"
    >
      {/* Image Container */}
      <Link
        to={`/cars/${car.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#18232D]/10 block focus:outline-none"
      >
        {!imgLoaded && (
          <div className="absolute inset-0 bg-slate-200 animate-pulse" aria-hidden="true" />
        )}
        <img
          src={primaryImg}
          alt={`${car.year} ${car.brand} ${car.model} ${car.variant}`}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgError(true);
            setImgLoaded(true);
          }}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101820]/55 via-[#101820]/15 to-transparent" />

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded-lg bg-[#101820]/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs tabular-nums">
            {car.year}
          </span>
          {badgeLabel && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#F97316] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              <Sparkles className="w-3 h-3" />
              {badgeLabel}
            </span>
          )}
          {!badgeLabel && car.featured && (
            <span className="rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#101820] shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Bottom Left Location Pill */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs font-medium text-white">
          <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
          <span>{car.location}</span>
        </div>
      </Link>

      {/* Top Right Quick Actions: Wishlist + Compare */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={handleCompare}
          aria-label={inCompare ? 'Remove from comparison' : 'Add to comparison'}
          title={inCompare ? 'In Compare' : 'Compare Car'}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
            inCompare
              ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-md'
              : 'bg-white/95 border-[#E5E7EB] text-[#101820] hover:bg-white hover:scale-105 shadow-sm'
          }`}
        >
          <GitCompareArrows className="w-4 h-4" />
        </button>

        <motion.button
          type="button"
          onClick={handleWishlist}
          animate={heartPulse ? { scale: [1, 1.32, 0.94, 1] } : { scale: 1 }}
          transition={{ duration: 0.35 }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
            wishlisted
              ? 'bg-[#F97316] border-[#F97316] text-white shadow-md'
              : 'bg-white/95 border-[#E5E7EB] text-[#101820] hover:bg-white hover:text-[#F97316] hover:scale-105 shadow-sm'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </motion.button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[#737373]">
          <span>{car.brand}</span>
          <span>{car.ownership}</span>
        </div>

        <Link
          to={`/cars/${car.id}`}
          className="mt-1 block focus:outline-none group-hover:text-[#F97316] transition-colors"
        >
          <h3 className="text-lg font-bold text-[#101820] leading-snug line-clamp-1 group-hover:text-[#F97316] transition-colors">
            {car.brand} {car.model}
          </h3>
          <p className="text-xs font-medium text-[#737373] line-clamp-1 mt-0.5">{car.variant}</p>
        </Link>

        {/* Key Specs Grid */}
        <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs text-[#171717] border-t border-[#E5E7EB] pt-3.5">
          <div className="flex items-center gap-1.5 text-[#737373]">
            <Gauge className="w-3.5 h-3.5 text-[#101820]/70 shrink-0" />
            <span className="truncate font-medium text-[#171717] tabular-nums">{formatKm(car.kmDriven)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#737373]">
            <Fuel className="w-3.5 h-3.5 text-[#101820]/70 shrink-0" />
            <span className="truncate font-medium text-[#171717]">{car.fuelType}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#737373]">
            <Settings2 className="w-3.5 h-3.5 text-[#101820]/70 shrink-0" />
            <span className="truncate font-medium text-[#171717]">{car.transmission}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#737373]">
            <MapPin className="w-3.5 h-3.5 text-[#101820]/70 shrink-0" />
            <span className="truncate font-medium text-[#171717]">{car.location}</span>
          </div>
        </div>

        {/* Footer Price + View Details */}
        <div className="mt-auto pt-4 mt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wider text-[#737373]">
              Asking Price
            </span>
            <span className="text-xl font-extrabold text-[#101820] tabular-nums tracking-tight">
              {formatLakhs(car.price)}
            </span>
          </div>

          <Link
            to={`/cars/${car.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#101820] px-4 py-2.5 text-xs font-bold text-white transition-all duration-200 hover:bg-[#F97316] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

