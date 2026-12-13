import React, { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Car } from '@/types';
import { CarCard } from './CarCard';

export function CarCarousel({
  cars,
  badgeLabel,
}: {
  cars: Car[];
  badgeLabel?: string;
}) {
  const swiperRef = useRef<SwiperInstance | null>(null);

  if (cars.length === 0) return null;

  return (
    <div className="relative">
      <div className="flex items-center justify-end gap-2.5 mb-5">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous vehicles"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] shadow-sm transition-all hover:bg-[#101820] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="Next vehicles"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] shadow-sm transition-all hover:bg-[#101820] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <Swiper
        modules={[Navigation, Pagination, A11y]}
        onSwiper={(s) => {
          swiperRef.current = s;
        }}
        spaceBetween={24}
        slidesPerView={1.12}
        grabCursor={true}
        breakpoints={{
          640: { slidesPerView: 2, spaceBetween: 20 },
          1024: { slidesPerView: 3, spaceBetween: 24 },
          1280: { slidesPerView: 3.25, spaceBetween: 24 },
        }}
        pagination={{ clickable: true, el: '.autohub-carousel-dots' }}
        className="!pb-2"
      >
        {cars.map((car, idx) => (
          <SwiperSlide key={car.id} className="!h-auto pb-2">
            <CarCard car={car} index={idx} badgeLabel={badgeLabel} />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="autohub-carousel-dots mt-5 flex justify-center gap-2 [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:bg-[#E5E7EB] [&_.swiper-pagination-bullet-active]:!w-6 [&_.swiper-pagination-bullet-active]:!bg-[#F97316] [&_.swiper-pagination-bullet]:transition-all" />
    </div>
  );
}

