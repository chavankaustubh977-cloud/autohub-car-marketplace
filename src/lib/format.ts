export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatLakhs(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakh`;
  }
  return formatINR(amount);
}

export function formatKm(km: number): string {
  if (!Number.isFinite(km)) return '0 km';
  return `${Math.round(km).toLocaleString('en-IN')} km`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const POPULAR_BRANDS = [
  'Maruti Suzuki',
  'Hyundai',
  'Tata',
  'Honda',
  'Mahindra',
  'Toyota',
  'Kia',
  'Volkswagen',
] as const;

export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'] as const;
export const TRANSMISSIONS = ['Automatic', 'Manual', 'DCT', 'CVT', 'AMT'] as const;
export const BODY_TYPES = ['SUV', 'Sedan', 'Hatchback', 'MUV', 'Coupe'] as const;
export const OWNERSHIP_OPTIONS = ['1st Owner', '2nd Owner', '3rd Owner'] as const;
export const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Ahmedabad', 'Kolkata'] as const;

export const FALLBACK_CAR_IMAGE = '/uploads/cars/mahindra-xuv700.jpg';

