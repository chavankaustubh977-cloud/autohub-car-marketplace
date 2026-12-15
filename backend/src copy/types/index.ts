export type UserRole = 'USER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';
export type CarStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ARCHIVED' | 'SOLD';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  listingCount?: number;
}

export interface Car {
  id: string;
  sellerId: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  price: number;
  kmDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: string;
  ownership: string;
  location: string;
  color: string;
  engineCc: number;
  powerBhp: number;
  seats: number;
  description: string;
  features: string[];
  images: string[];
  sellerName: string;
  sellerPhone: string;
  status: CarStatus;
  rejectionReason: string | null;
  featured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  enquiryCount?: number;
  sellerEmail?: string;
  matchScore?: number;
  matchReasons?: string[];
}

export interface Enquiry {
  id: string;
  carId: string;
  buyerId: string | null;
  sellerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'CLOSED';
  createdAt: string;
  brand?: string;
  model?: string;
  variant?: string;
  year?: number;
  price?: number;
  imagesJson?: string;
  sellerName?: string;
}

export interface Report {
  id: string;
  carId: string;
  reporterId: string | null;
  reason: string;
  details: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  brand?: string;
  model?: string;
  year?: number;
  reporterName?: string;
}

export interface ActivityLog {
  id: string;
  actorId: string | null;
  actorName: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface PriceEstimate {
  estimatedPrice: number;
  minPrice: number;
  maxPrice: number;
  confidence: string;
  comparablesCount: number;
  comparableCars: Car[];
  factors: Array<{ label: string; impact: string }>;
  projection: Array<{ year: number; value: number }>;
  disclaimer: string;
}

export interface CarsListResponse {
  cars: Car[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  brandCounts: Array<{ brand: string; count: number }>;
  models: Array<{ brand: string; model: string }>;
  locations: string[];
}

