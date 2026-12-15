import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight, Lock } from 'lucide-react';
import type { Car } from '@/types';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { CarCard } from '@/components/CarCard';
import { CarGridSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';

export function WishlistPage() {
  const { user, loading: authLoading, toggleWishlist } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest<{ cars: Car[] }>('/api/wishlist')
      .then((res) => setCars(res.cars || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!authLoading) loadSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const handleRemove = async (carId: string) => {
    await toggleWishlist(carId);
    setCars((prev) => prev.filter((c) => c.id !== carId));
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Saved Collection
            </span>
            <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#101820]">
              Your Wishlist
            </h1>
            <p className="mt-1 text-sm text-[#737373]">
              Vehicles saved to your AutoHub account across sessions.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#101820] hover:text-[#F97316]"
          >
            <span>Explore More Cars</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {!authLoading && !user ? (
          <EmptyState
            icon={<Lock className="w-7 h-7 text-[#F97316]" />}
            title="Sign in to view your wishlist"
            description="Your saved cars are securely tied to your AutoHub account so you can access them from any device."
            action={
              <Link
                to="/auth?redirect=/wishlist"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-bold text-white"
              >
                <span>Login / Register</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        ) : loading ? (
          <CarGridSkeleton count={3} />
        ) : cars.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-7 h-7 text-[#F97316]" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any vehicle card to save it here for quick comparison and follow-up."
            action={
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-[#101820] px-6 py-3 text-sm font-bold text-white hover:bg-[#F97316] transition-colors"
              >
                <span>Browse Approved Cars</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car, idx) => (
              <div key={car.id} className="space-y-2">
                <CarCard car={car} index={idx} />
                <button
                  type="button"
                  onClick={() => handleRemove(car.id)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white py-2 text-xs font-semibold text-[#737373] hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove from Wishlist</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

