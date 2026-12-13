import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ImageOff,
  ZoomIn,
} from 'lucide-react';
import { FALLBACK_CAR_IMAGE } from '@/lib/format';

export function ImageGallery({
  images,
  altTitle,
}: {
  images: string[];
  altTitle: string;
}) {
  const safeImages = images.length > 0 ? images : [FALLBACK_CAR_IMAGE];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [loadedMap, setLoadedMap] = useState<Record<number, boolean>>({});
  const [errorMap, setErrorMap] = useState<Record<number, boolean>>({});

  const mainSwiperRef = useRef<SwiperInstance | null>(null);
  const lightboxSwiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setLoadedMap({});
    setErrorMap({});
  }, [images]);

  const goTo = (idx: number) => {
    const bounded = (idx + safeImages.length) % safeImages.length;
    setActiveIndex(bounded);
    mainSwiperRef.current?.slideTo(bounded);
    lightboxSwiperRef.current?.slideTo(bounded);
  };

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        goTo(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goTo(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, activeIndex, safeImages.length]);

  const resolveSrc = (idx: number) =>
    errorMap[idx] ? FALLBACK_CAR_IMAGE : safeImages[idx] || FALLBACK_CAR_IMAGE;

  return (
    <div className="space-y-3.5">
      {/* Main Interactive Frame */}
      <div className="group relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#101820]">
        <Swiper
          modules={[Navigation, A11y]}
          onSwiper={(s) => {
            mainSwiperRef.current = s;
          }}
          onSlideChange={(s) => setActiveIndex(s.activeIndex)}
          slidesPerView={1}
          spaceBetween={0}
          className="aspect-[16/10] sm:aspect-[16/10] w-full"
        >
          {safeImages.map((_, idx) => (
            <SwiperSlide key={idx} className="relative h-full w-full overflow-hidden">
              {!loadedMap[idx] && (
                <div className="absolute inset-0 bg-slate-800 animate-pulse" aria-hidden="true" />
              )}
              <img
                src={resolveSrc(idx)}
                alt={`${altTitle} — photo ${idx + 1}`}
                onClick={() => setLightboxOpen(true)}
                onLoad={() => setLoadedMap((p) => ({ ...p, [idx]: true }))}
                onError={() => {
                  setErrorMap((p) => ({ ...p, [idx]: true }));
                  setLoadedMap((p) => ({ ...p, [idx]: true }));
                }}
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              {errorMap[idx] && (
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/60 px-2 py-1 text-[11px] text-white">
                  <ImageOff className="w-3 h-3" /> Fallback preview
                </span>
              )}
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Image Count Indicator */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-lg bg-[#101820]/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs tabular-nums">
          {activeIndex + 1} / {safeImages.length}
        </div>

        {/* Fullscreen Trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open fullscreen gallery"
          className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 rounded-xl bg-[#101820]/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-all hover:bg-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Fullscreen</span>
        </button>

        {/* Zoom hint */}
        <div className="pointer-events-none absolute bottom-3.5 right-3.5 z-10 hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#101820]/70 px-2.5 py-1 text-[11px] font-medium text-white/90 opacity-0 group-hover:opacity-100 transition-opacity">
          <ZoomIn className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Click to inspect</span>
        </div>

        {/* Prev / Next Controls */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#101820] shadow-lg transition-all hover:bg-[#F97316] hover:text-white active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#101820] shadow-lg transition-all hover:bg-[#F97316] hover:text-white active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails Strip */}
      {safeImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((_, idx) => {
            const active = idx === activeIndex;
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => goTo(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`relative h-16 w-24 sm:h-20 sm:w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                  active
                    ? 'border-[#F97316] ring-2 ring-[#F97316]/30 scale-[1.02]'
                    : 'border-[#E5E7EB] opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={resolveSrc(idx)}
                  alt={`${altTitle} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[100] flex flex-col bg-[#101820]/96 backdrop-blur-md text-white"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen vehicle gallery"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/10">
              <div>
                <h3 className="text-sm sm:text-base font-bold">{altTitle}</h3>
                <p className="text-xs text-white/60 tabular-nums">
                  Photo {activeIndex + 1} of {safeImages.length} · Use arrow keys or swipe · Press Esc to close
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen gallery"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-[#F97316] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Stage */}
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex-1 flex items-center justify-center p-4 sm:p-10 overflow-hidden"
            >
              <Swiper
                modules={[Navigation, A11y]}
                initialSlide={activeIndex}
                onSwiper={(s) => {
                  lightboxSwiperRef.current = s;
                }}
                onSlideChange={(s) => setActiveIndex(s.activeIndex)}
                slidesPerView={1}
                className="w-full max-w-5xl h-full max-h-[75vh]"
              >
                {safeImages.map((_, idx) => (
                  <SwiperSlide key={idx} className="flex items-center justify-center">
                    <img
                      src={resolveSrc(idx)}
                      alt={`${altTitle} fullscreen ${idx + 1}`}
                      className="max-h-[72vh] w-auto mx-auto rounded-xl object-contain shadow-2xl"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>

              {safeImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex - 1)}
                    aria-label="Previous image"
                    className="hidden sm:flex absolute left-6 top-1/2 -translate-y-1/2 z-10 h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#18232D]/90 text-white hover:bg-[#F97316] transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex + 1)}
                    aria-label="Next image"
                    className="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 z-10 h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#18232D]/90 text-white hover:bg-[#F97316] transition-colors"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </motion.div>

            {/* Lightbox Thumbnail Strip */}
            {safeImages.length > 1 && (
              <div className="flex items-center justify-center gap-2.5 px-4 pb-5 overflow-x-auto">
                {safeImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goTo(idx)}
                    className={`h-14 w-20 rounded-lg overflow-hidden border-2 transition-all ${
                      idx === activeIndex
                        ? 'border-[#F97316] opacity-100 scale-105'
                        : 'border-white/20 opacity-50 hover:opacity-90'
                    }`}
                  >
                    <img src={resolveSrc(idx)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

