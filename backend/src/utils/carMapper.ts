export interface CarImageRecord {
  id: string;
  carId: string;
  imageUrl: string;
  publicId: string;
  isPrimary: boolean;
  createdAt: Date | string;
}

export interface CarWithImagesRecord {
  id: string;
  sellerId: string;
  brand: string;
  model: string;
  variant: string;
  manufacturingYear: number;
  price: number;
  kilometresDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: string;
  ownership: string;
  location: string;
  registrationNumber: string | null;
  color: string;
  engineCc: number;
  powerBhp: number;
  seats: number;
  description: string;
  features: string[];
  sellerName: string;
  sellerPhone: string;
  status: string;
  rejectionReason: string | null;
  featured: boolean;
  views: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  images?: CarImageRecord[];
  seller?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
  };
  _count?: {
    enquiries?: number;
  };
}

export function mapCarDto(car: CarWithImagesRecord) {
  const sortedImages = [...(car.images || [])].sort(
    (a, b) => Number(b.isPrimary) - Number(a.isPrimary)
  );

  return {
    id: car.id,
    sellerId: car.sellerId,
    brand: car.brand,
    model: car.model,
    variant: car.variant,
    manufacturingYear: car.manufacturingYear,
    year: car.manufacturingYear,
    price: car.price,
    kilometresDriven: car.kilometresDriven,
    kmDriven: car.kilometresDriven,
    fuelType: car.fuelType,
    transmission: car.transmission,
    bodyType: car.bodyType,
    ownership: car.ownership,
    location: car.location,
    registrationNumber: car.registrationNumber,
    color: car.color,
    engineCc: car.engineCc,
    powerBhp: car.powerBhp,
    seats: car.seats,
    description: car.description,
    features: car.features || [],
    carImages: sortedImages,
    images: sortedImages.map((img) => img.imageUrl),
    sellerName: car.sellerName || car.seller?.name || '',
    sellerPhone: car.sellerPhone || car.seller?.phone || '',
    sellerEmail: car.seller?.email,
    status: car.status,
    rejectionReason: car.rejectionReason,
    featured: car.featured,
    views: car.views,
    enquiryCount: car._count?.enquiries ?? 0,
    createdAt: car.createdAt,
    updatedAt: car.updatedAt,
  };
}

