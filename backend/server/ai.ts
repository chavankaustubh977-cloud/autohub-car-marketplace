import { db } from './db.ts';

export interface CarRow {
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
  featuresJson: string;
  imagesJson: string;
  sellerName: string;
  sellerPhone: string;
  status: string;
  rejectionReason: string | null;
  featured: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export function hydrateCar(row: CarRow) {
  return {
    ...row,
    features: safeParseArray(row.featuresJson),
    images: safeParseArray(row.imagesJson),
    featured: Boolean(row.featured),
  };
}

function safeParseArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Reference base showroom prices (INR) used as fallback anchors when inventory count is small
const BASE_MODEL_MSRP: Record<string, number> = {
  'mahindra xuv700': 2450000,
  'tata harrier': 2250000,
  'volkswagen virtus': 1850000,
  'maruti suzuki grand vitara': 1980000,
  'hyundai creta': 1850000,
  'honda city': 1620000,
  'toyota fortuner': 4250000,
  'kia seltos': 1890000,
  'maruti suzuki brezza': 1320000,
  'tata nexon': 1380000,
};

const BRAND_DEFAULT_MSRP: Record<string, number> = {
  'maruti suzuki': 1250000,
  hyundai: 1550000,
  tata: 1650000,
  honda: 1500000,
  mahindra: 2100000,
  toyota: 3200000,
  kia: 1750000,
  volkswagen: 1750000,
};

export interface EstimateInput {
  brand: string;
  model: string;
  year: number;
  kmDriven: number;
  fuelType: string;
  transmission: string;
  ownership: string;
}

export function estimateCarPrice(input: EstimateInput) {
  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - Number(input.year || currentYear));

  // Query real comparable approved cars from SQLite
  const exactMatches = db
    .prepare(
      `SELECT * FROM cars WHERE status = 'APPROVED' AND LOWER(brand) = LOWER(?) AND LOWER(model) LIKE LOWER(?)`
    )
    .all(input.brand.trim(), `%${input.model.trim()}%`) as unknown as CarRow[];

  const brandMatches =
    exactMatches.length > 0
      ? exactMatches
      : (db
          .prepare(`SELECT * FROM cars WHERE status = 'APPROVED' AND LOWER(brand) = LOWER(?)`)
          .all(input.brand.trim()) as unknown as CarRow[]);

  const modelKey = `${input.brand} ${input.model}`.toLowerCase().trim();
  const refMsrp =
    BASE_MODEL_MSRP[modelKey] ??
    BRAND_DEFAULT_MSRP[input.brand.toLowerCase().trim()] ??
    1600000;

  // Depreciation curve: year 1 -13%, subsequent years -9.5% compounding, floor at 28%
  let retention = 1;
  if (age >= 1) {
    retention *= 0.87 * Math.pow(0.905, age - 1);
  }
  retention = Math.max(0.28, retention);

  let modelEstimate = refMsrp * retention;

  // Fuel & transmission adjustments
  if (input.fuelType === 'Hybrid' || input.fuelType === 'Electric') modelEstimate *= 1.07;
  else if (input.fuelType === 'Diesel') modelEstimate *= 1.04;

  if (['Automatic', 'DCT', 'CVT'].includes(input.transmission)) {
    modelEstimate *= 1.06;
  }

  // Ownership adjustment
  if (input.ownership === '2nd Owner') modelEstimate *= 0.91;
  else if (input.ownership === '3rd Owner') modelEstimate *= 0.82;

  // Mileage adjustment vs expected 11,500 km/yr
  const expectedKm = Math.max(8000, age * 11500);
  const kmDelta = Number(input.kmDriven || 0) - expectedKm;
  const kmAdjustment = Math.max(-220000, Math.min(120000, -kmDelta * 2.4));
  modelEstimate += kmAdjustment;

  // Blend with actual comparable listings in SQLite when available
  let blendedPrice = modelEstimate;
  if (exactMatches.length > 0) {
    const adjustedComparables = exactMatches.map((c) => {
      const cAge = Math.max(0, currentYear - c.year);
      const ageDiff = cAge - age;
      const kmDiff = c.kmDriven - Number(input.kmDriven || 0);
      return c.price * Math.pow(1.08, ageDiff) + kmDiff * 2.0;
    });
    const avgComp =
      adjustedComparables.reduce((acc, v) => acc + v, 0) / adjustedComparables.length;
    const compWeight = Math.min(0.65, exactMatches.length * 0.25);
    blendedPrice = avgComp * compWeight + modelEstimate * (1 - compWeight);
  }

  const roundedEstimate = Math.round(blendedPrice / 5000) * 5000;
  const spread = exactMatches.length >= 2 ? 0.055 : 0.075;
  const minPrice = Math.round((roundedEstimate * (1 - spread)) / 5000) * 5000;
  const maxPrice = Math.round((roundedEstimate * (1 + spread)) / 5000) * 5000;

  const factors = [
    {
      label: 'Vehicle Age & Depreciation',
      impact: age === 0 ? 'Current model year' : `${age} yr${age > 1 ? 's' : ''} (${Math.round(retention * 100)}% residual factor)`,
    },
    {
      label: 'Odometer Delta',
      impact:
        kmAdjustment >= 0
          ? `Lower-than-average usage (+₹${Math.abs(Math.round(kmAdjustment)).toLocaleString('en-IN')})`
          : `Higher-than-average usage (-₹${Math.abs(Math.round(kmAdjustment)).toLocaleString('en-IN')})`,
    },
    {
      label: 'Powertrain & Gearbox',
      impact: `${input.fuelType} · ${input.transmission}`,
    },
    {
      label: 'Live Inventory Comparables',
      impact:
        exactMatches.length > 0
          ? `${exactMatches.length} matching ${input.brand} ${input.model} listing(s) in AutoHub DB`
          : brandMatches.length > 0
          ? `${brandMatches.length} ${input.brand} comparable(s) + segment depreciation model`
          : 'Segment depreciation curve (no identical active listing yet)',
    },
  ];

  // Build 5-year depreciation curve for animated chart
  const projection = Array.from({ length: 6 }, (_, offset) => {
    const yr = currentYear - Math.min(age, 2) + offset;
    const yAge = Math.max(0, yr - Number(input.year || currentYear));
    const yRet = yAge === 0 ? 1 : Math.max(0.28, 0.87 * Math.pow(0.905, yAge - 1));
    return {
      year: yr,
      value: Math.round((refMsrp * yRet) / 10000) * 10000,
    };
  });

  return {
    estimatedPrice: roundedEstimate,
    minPrice,
    maxPrice,
    confidence: exactMatches.length >= 2 ? 'High' : exactMatches.length === 1 ? 'Moderate' : 'Baseline Model',
    comparablesCount: exactMatches.length,
    comparableCars: brandMatches.slice(0, 3).map(hydrateCar),
    factors,
    projection,
    disclaimer:
      'AI Estimate derived from AutoHub live SQLite inventory comparables and age/mileage depreciation curves. Actual transaction price depends on physical inspection and service history.',
  };
}

export function getSmartRecommendations(params: {
  budgetMax?: number;
  fuelType?: string;
  transmission?: string;
  bodyType?: string;
  location?: string;
  userId?: string | null;
}) {
  const cars = db
    .prepare(`SELECT * FROM cars WHERE status = 'APPROVED' ORDER BY createdAt DESC`)
    .all() as unknown as CarRow[];

  let wishlistBrands = new Set<string>();
  let wishlistBodies = new Set<string>();
  if (params.userId) {
    const saved = db
      .prepare(
        `SELECT c.brand, c.bodyType FROM wishlists w JOIN cars c ON c.id = w.carId WHERE w.userId = ?`
      )
      .all(params.userId) as Array<{ brand: string; bodyType: string }>;
    saved.forEach((s) => {
      wishlistBrands.add(s.brand.toLowerCase());
      wishlistBodies.add(s.bodyType.toLowerCase());
    });
  }

  const currentYear = new Date().getFullYear();

  const scored = cars.map((car) => {
    let score = 55;
    const reasons: string[] = [];

    if (params.budgetMax && params.budgetMax > 0) {
      if (car.price <= params.budgetMax) {
        score += 20;
        const savings = params.budgetMax - car.price;
        if (savings > 150000) {
          reasons.push(`₹${(savings / 100000).toFixed(1)}L under your max budget`);
        } else {
          reasons.push('Fits cleanly inside your target budget');
        }
      } else if (car.price <= params.budgetMax * 1.12) {
        score += 5;
        reasons.push('Slightly above target budget');
      } else {
        score -= 22;
      }
    }

    if (params.fuelType && params.fuelType !== 'All') {
      if (car.fuelType.toLowerCase() === params.fuelType.toLowerCase()) {
        score += 12;
        reasons.push(`${car.fuelType} powertrain match`);
      } else {
        score -= 8;
      }
    }

    if (params.transmission && params.transmission !== 'All') {
      const isAutoQuery = params.transmission.toLowerCase() === 'automatic';
      const isCarAuto = ['automatic', 'dct', 'cvt', 'amt'].includes(car.transmission.toLowerCase());
      if (car.transmission.toLowerCase() === params.transmission.toLowerCase() || (isAutoQuery && isCarAuto)) {
        score += 10;
        reasons.push(`${car.transmission} gearbox match`);
      } else {
        score -= 6;
      }
    }

    if (params.bodyType && params.bodyType !== 'All') {
      if (car.bodyType.toLowerCase() === params.bodyType.toLowerCase()) {
        score += 10;
        reasons.push(`${car.bodyType} body style`);
      }
    }

    if (params.location && params.location !== 'All') {
      if (car.location.toLowerCase().includes(params.location.toLowerCase())) {
        score += 8;
        reasons.push(`Located in ${car.location}`);
      }
    }

    if (wishlistBrands.has(car.brand.toLowerCase()) || wishlistBodies.has(car.bodyType.toLowerCase())) {
      score += 8;
      reasons.push('Aligned with your saved wishlist');
    }

    const age = Math.max(1, currentYear - car.year);
    const kmPerYear = car.kmDriven / age;
    if (kmPerYear < 10000) {
      score += 6;
      reasons.push(`Low annual usage (~${Math.round(kmPerYear).toLocaleString('en-IN')} km/yr)`);
    }

    if (car.ownership === '1st Owner') {
      score += 4;
      reasons.push('1st owner listing');
    }

    return {
      ...hydrateCar(car),
      matchScore: Math.max(25, Math.min(99, score)),
      matchReasons: reasons.slice(0, 3),
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, 6);
}

export function queryAiAssistant(prompt: string) {
  const q = prompt.toLowerCase();
  const detected: Record<string, string | number> = {};

  // Parse budget like "under 18 lakh", "below 20L", "max 15 lakhs"
  const lakhMatch = q.match(/(?:under|below|max|within|upto|up to|<)\s*(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)/i)
    || q.match(/(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)/i);
  if (lakhMatch) {
    detected.maxPrice = Math.round(parseFloat(lakhMatch[1]) * 100000);
  }

  const brands = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda', 'Mahindra', 'Toyota', 'Kia', 'Volkswagen'];
  for (const b of brands) {
    if (q.includes(b.toLowerCase()) || (b === 'Volkswagen' && q.includes('vw')) || (b === 'Maruti Suzuki' && q.includes('maruti'))) {
      detected.brand = b;
      break;
    }
  }

  const fuels = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'];
  for (const f of fuels) {
    if (q.includes(f.toLowerCase())) {
      detected.fuelType = f;
      break;
    }
  }

  if (q.includes('automatic') || q.includes('auto') || q.includes('dsg') || q.includes('dct') || q.includes('cvt')) {
    detected.transmission = 'Automatic';
  } else if (q.includes('manual')) {
    detected.transmission = 'Manual';
  }

  if (q.includes('suv')) detected.bodyType = 'SUV';
  else if (q.includes('sedan')) detected.bodyType = 'Sedan';
  else if (q.includes('hatchback')) detected.bodyType = 'Hatchback';

  const cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad', 'Chennai'];
  for (const c of cities) {
    if (q.includes(c.toLowerCase()) || (c === 'Bengaluru' && q.includes('bangalore'))) {
      detected.location = c;
      break;
    }
  }

  const kmMatch = q.match(/(?:under|below|less than|<)\s*(\d+)\s*k?\s*km/i);
  if (kmMatch) {
    const raw = parseInt(kmMatch[1], 10);
    detected.maxKm = raw < 500 ? raw * 1000 : raw;
  }

  // Query SQLite with detected constraints
  const where: string[] = [`status = 'APPROVED'`];
  const args: (string | number)[] = [];

  if (detected.maxPrice) {
    where.push('price <= ?');
    args.push(detected.maxPrice);
  }
  if (detected.brand) {
    where.push('LOWER(brand) = LOWER(?)');
    args.push(detected.brand);
  }
  if (detected.fuelType) {
    where.push('LOWER(fuelType) = LOWER(?)');
    args.push(detected.fuelType);
  }
  if (detected.transmission === 'Automatic') {
    where.push(`transmission IN ('Automatic', 'DCT', 'CVT', 'AMT')`);
  } else if (detected.transmission === 'Manual') {
    where.push(`transmission = 'Manual'`);
  }
  if (detected.bodyType) {
    where.push('LOWER(bodyType) = LOWER(?)');
    args.push(detected.bodyType);
  }
  if (detected.location) {
    where.push('LOWER(location) LIKE LOWER(?)');
    args.push(`%${detected.location}%`);
  }
  if (detected.maxKm) {
    where.push('kmDriven <= ?');
    args.push(detected.maxKm);
  }

  const sql = `SELECT * FROM cars WHERE ${where.join(' AND ')} ORDER BY featured DESC, createdAt DESC LIMIT 6`;
  let matches = db.prepare(sql).all(...args) as unknown as CarRow[];
  let relaxed = false;

  if (matches.length === 0) {
    relaxed = true;
    // Fallback to smart recommendations using whatever criteria were extracted
    const recs = getSmartRecommendations({
      budgetMax: detected.maxPrice ? Number(detected.maxPrice) : undefined,
      fuelType: detected.fuelType ? String(detected.fuelType) : undefined,
      transmission: detected.transmission ? String(detected.transmission) : undefined,
      bodyType: detected.bodyType ? String(detected.bodyType) : undefined,
      location: detected.location ? String(detected.location) : undefined,
    });
    return {
      detectedFilters: detected,
      exactMatchCount: 0,
      relaxed: true,
      summary:
        Object.keys(detected).length > 0
          ? `No active approved listing matched every single constraint simultaneously. Here are the closest real vehicles from AutoHub inventory ranked by fit.`
          : `Showing top curated vehicles currently approved in the AutoHub marketplace.`,
      cars: recs,
    };
  }

  const criteriaLabels: string[] = [];
  if (detected.brand) criteriaLabels.push(String(detected.brand));
  if (detected.bodyType) criteriaLabels.push(String(detected.bodyType));
  if (detected.fuelType) criteriaLabels.push(String(detected.fuelType));
  if (detected.transmission) criteriaLabels.push(String(detected.transmission));
  if (detected.maxPrice) criteriaLabels.push(`under ₹${(Number(detected.maxPrice) / 100000).toFixed(1)}L`);
  if (detected.location) criteriaLabels.push(`in ${detected.location}`);
  if (detected.maxKm) criteriaLabels.push(`under ${Number(detected.maxKm).toLocaleString('en-IN')} km`);

  return {
    detectedFilters: detected,
    exactMatchCount: matches.length,
    relaxed,
    summary:
      criteriaLabels.length > 0
        ? `Found ${matches.length} approved vehicle${matches.length > 1 ? 's' : ''} matching ${criteriaLabels.join(', ')}.`
        : `Found ${matches.length} approved vehicles in active inventory. Tip: try specifying a budget, brand, fuel type, or city (e.g., "Automatic SUV under 20 lakhs in Bengaluru").`,
    cars: matches.map(hydrateCar),
  };
}
