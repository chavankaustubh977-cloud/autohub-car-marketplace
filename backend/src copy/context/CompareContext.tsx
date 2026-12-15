import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Car } from '@/types';
import { useToast } from './ToastContext';

interface CompareContextValue {
  compareCars: Car[];
  addToCompare: (car: Car) => void;
  removeFromCompare: (carId: string) => void;
  toggleCompare: (car: Car) => void;
  clearCompare: () => void;
  isInCompare: (carId: string) => boolean;
}

const STORAGE_KEY = 'autohub_compare_ids_v1';
const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareCars, setCompareCars] = useState<Car[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareCars));
    } catch {
      // ignore storage quota errors
    }
  }, [compareCars]);

  const isInCompare = (carId: string) => compareCars.some((c) => c.id === carId);

  const addToCompare = (car: Car) => {
    if (isInCompare(car.id)) return;
    if (compareCars.length >= 3) {
      showToast('You can compare up to 3 vehicles side-by-side.', 'info');
      return;
    }
    setCompareCars((prev) => [...prev, car]);
    showToast(`Added ${car.brand} ${car.model} to comparison.`, 'success');
  };

  const removeFromCompare = (carId: string) => {
    setCompareCars((prev) => prev.filter((c) => c.id !== carId));
  };

  const toggleCompare = (car: Car) => {
    if (isInCompare(car.id)) {
      removeFromCompare(car.id);
      showToast(`Removed ${car.brand} ${car.model} from comparison.`, 'info');
    } else {
      addToCompare(car);
    }
  };

  const clearCompare = () => setCompareCars([]);

  return (
    <CompareContext.Provider
      value={{
        compareCars,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}

