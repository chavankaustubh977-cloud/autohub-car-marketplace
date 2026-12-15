import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from 'framer-motion';
import { ArrowRight, PlusCircle, Shield, Sparkles } from 'lucide-react';
import { VehicleSearch } from './VehicleSearch';

const LINE_ONE = ['YOUR', 'NEXT', 'DRIVE'];
const LINE_TWO = ['STARTS', 'HERE.'];
const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  // Subtle mouse-following parallax on desktop
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 22 });

  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], ['-14px', '14px']);
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], ['-10px', '10px']);
  const gridShiftX = useTransform(smoothX, [-0.5, 0.5], ['10px', '-10px']);

  // Scroll-based cinematic transition into next section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.2]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex flex-col justify-end bg-[#101820] text-white overflow-hidden pt-28 pb-12 sm:pb-16"
    >
      {/* Background Cinematic Car Photography + Slow Zoom + Parallax */}
      <motion.div
        style={{ y: scrollBgY, opacity: scrollOpacity }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={{ x: bgShiftX, y: bgShiftY }}
          className="absolute -inset-6"
        >
          <motion.img
            src="/images/hero-car.jpg"
            alt="Luxury automotive coupe in dark architectural light"
            initial={{ scale: 1.02 }}
            animate={{ scale: 1.09 }}
            transition={{ duration: 22, ease: 'easeOut' }}
            className="h-full w-full object-cover object-center sm:object-right"
          />
        </motion.div>

        {/* Carefully tuned editorial gradient overlay for crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101820]/95 via-[#101820]/75 to-[#101820]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101820] via-[#101820]/30 to-[#101820]/50" />

        {/* Subtle decorative architectural grid lines moving gently */}
        <motion.div
          style={{ x: gridShiftX }}
          animate={{ opacity: [0.06, 0.11, 0.06] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:84px_84px]"
        />
      </motion.div>

      {/* Editorial Foreground */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 lg:space-y-12">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-xs mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
            <span>AutoHub · Find Your Perfect Drive</span>
          </motion.div>

          {/* Word-by-word masked headline reveal */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03] uppercase">
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              {LINE_ONE.map((word, idx) => (
                <span key={word} className="overflow-hidden inline-block">
                  <motion.span
                    className="inline-block"
                    initial={{ y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.1 + idx * 0.08, ease: EASE }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </span>
            <span className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[#F97316]">
              {LINE_TWO.map((word, idx) => (
                <span key={word} className="overflow-hidden inline-block">
                  <motion.span
                    className="inline-block"
                    initial={{ y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.34 + idx * 0.09, ease: EASE }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </span>
          </h1>

          {/* Supporting Description */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.5, ease: EASE }}
            className="mt-5 max-w-xl text-base sm:text-lg text-white/80 leading-relaxed font-normal"
          >
            Discover exceptional cars, explore better choices and find the drive that feels right.
          </motion.p>

          {/* Staggered CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.62, ease: EASE }}
            >
              <Link
                to="/explore"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F97316]/30 transition-all duration-200 hover:bg-[#EA580C] hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Explore Cars</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.72, ease: EASE }}
            >
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#101820] hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Sell Your Car</span>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.85 }}
              className="hidden sm:flex items-center gap-2 text-xs text-white/65 pl-2"
            >
              <Shield className="w-4 h-4 text-[#F97316]" />
              <span>Moderated listings · Direct seller contact</span>
            </motion.div>
          </div>
        </div>

        {/* Search Panel entering smoothly from below */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.72, ease: EASE }}
        >
          <VehicleSearch variant="hero" />
        </motion.div>
      </div>
    </section>
  );
}

