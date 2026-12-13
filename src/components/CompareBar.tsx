import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GitCompareArrows, X, ArrowRight } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';
import { formatLakhs } from '@/lib/format';

export function CompareBar() {
  const { compareCars, removeFromCompare, clearCompare } = useCompare();

  return (
    <AnimatePresence>
      {compareCars.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl rounded-2xl border border-white/15 bg-[#101820] text-white p-3.5 shadow-2xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-x-auto">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F97316] shrink-0">
                <GitCompareArrows className="w-4 h-4" />
                Compare ({compareCars.length}/3)
              </span>
              <div className="flex items-center gap-2">
                {compareCars.map((car) => (
                  <div
                    key={car.id}
                    className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-1.5 text-xs shrink-0"
                  >
                    <img
                      src={car.images[0]}
                      alt={car.model}
                      className="h-6 w-8 rounded object-cover"
                    />
                    <span className="font-semibold">
                      {car.brand} {car.model}
                    </span>
                    <span className="text-white/60 hidden md:inline">{formatLakhs(car.price)}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(car.id)}
                      aria-label={`Remove ${car.model} from compare`}
                      className="text-white/60 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 justify-end">
              <button
                type="button"
                onClick={clearCompare}
                className="rounded-xl px-3 py-2 text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                Clear
              </button>
              <Link
                to="/compare"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors"
              >
                <span>Compare Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

