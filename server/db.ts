import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'autohub.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      phone TEXT DEFAULT '',
      city TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'USER',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cars (
      id TEXT PRIMARY KEY,
      sellerId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      variant TEXT NOT NULL,
      year INTEGER NOT NULL,
      price INTEGER NOT NULL,
      kmDriven INTEGER NOT NULL,
      fuelType TEXT NOT NULL,
      transmission TEXT NOT NULL,
      bodyType TEXT NOT NULL,
      ownership TEXT NOT NULL,
      location TEXT NOT NULL,
      color TEXT NOT NULL,
      engineCc INTEGER DEFAULT 1498,
      powerBhp INTEGER DEFAULT 115,
      seats INTEGER DEFAULT 5,
      description TEXT NOT NULL,
      featuresJson TEXT NOT NULL,
      imagesJson TEXT NOT NULL,
      sellerName TEXT NOT NULL,
      sellerPhone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      rejectionReason TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      carId TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      createdAt TEXT NOT NULL,
      PRIMARY KEY (userId, carId)
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      carId TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      buyerId TEXT REFERENCES users(id) ON DELETE SET NULL,
      sellerId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      buyerName TEXT NOT NULL,
      buyerEmail TEXT NOT NULL,
      buyerPhone TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      carId TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      reporterId TEXT REFERENCES users(id) ON DELETE SET NULL,
      reason TEXT NOT NULL,
      details TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'OPEN',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      actorId TEXT REFERENCES users(id) ON DELETE SET NULL,
      actorName TEXT NOT NULL,
      action TEXT NOT NULL,
      targetType TEXT NOT NULL,
      targetId TEXT NOT NULL,
      details TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    );
  `);
}

export function logActivity(
  actorId: string | null,
  actorName: string,
  action: string,
  targetType: 'CAR' | 'USER' | 'ENQUIRY' | 'REPORT',
  targetId: string,
  details = ''
) {
  const stmt = db.prepare(`
    INSERT INTO activity_logs (id, actorId, actorName, action, targetType, targetId, details, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    crypto.randomUUID(),
    actorId,
    actorName,
    action,
    targetType,
    targetId,
    details,
    new Date().toISOString()
  );
}

export function seedDatabaseIfEmpty() {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (countRow.count > 0) return;

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  const adminId = 'usr-admin-001';
  const seller1Id = 'usr-seller-001';
  const seller2Id = 'usr-seller-002';
  const buyerId = 'usr-buyer-001';

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, passwordHash, phone, city, role, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)
  `);

  insertUser.run(
    adminId,
    'Aarav Mehta',
    'admin@autohub.in',
    bcrypt.hashSync('Admin@123', 10),
    '+91 98201 11200',
    'Mumbai',
    'ADMIN',
    hoursAgo(480)
  );
  insertUser.run(
    seller1Id,
    'Rohan Kapoor',
    'rohan@autohub.in',
    bcrypt.hashSync('Seller@123', 10),
    '+91 98450 22310',
    'Bengaluru',
    'USER',
    hoursAgo(360)
  );
  insertUser.run(
    seller2Id,
    'Priya Nair',
    'priya@autohub.in',
    bcrypt.hashSync('Seller@123', 10),
    '+91 98111 44590',
    'Delhi NCR',
    'USER',
    hoursAgo(240)
  );
  insertUser.run(
    buyerId,
    'Siddharth Verma',
    'buyer@autohub.in',
    bcrypt.hashSync('Buyer@123', 10),
    '+91 97654 88120',
    'Pune',
    'USER',
    hoursAgo(120)
  );

  const insertCar = db.prepare(`
    INSERT INTO cars (
      id, sellerId, brand, model, variant, year, price, kmDriven,
      fuelType, transmission, bodyType, ownership, location, color,
      engineCc, powerBhp, seats, description, featuresJson, imagesJson,
      sellerName, sellerPhone, status, rejectionReason, featured, views,
      createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seededCars = [
    {
      id: 'car-mahindra-xuv700-2023',
      sellerId: seller1Id,
      brand: 'Mahindra',
      model: 'XUV700',
      variant: 'AX7 Luxury Pack Diesel AT',
      year: 2023,
      price: 2145000,
      kmDriven: 18400,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Bengaluru',
      color: 'Midnight Black',
      engineCc: 2198,
      powerBhp: 182,
      seats: 7,
      description:
        'Single-owner Mahindra XUV700 AX7 Luxury Pack in Midnight Black. Equipped with Level-2 ADAS, Sony 3D 12-speaker audio, dual 10.25-inch HD screens, panoramic skyroof, and 360-degree camera. Complete authorized Mahindra service history maintained.',
      features: [
        'Panoramic Skyroof',
        'ADAS Level 2',
        'Sony 3D Audio',
        '360-Degree Camera',
        'Dual-Zone Climate Control',
        'Wireless Charging',
        'Electronic Parking Brake',
        '6 Airbags',
      ],
      images: [
        '/uploads/cars/mahindra-xuv700.jpg',
        '/uploads/cars/mahindra-xuv700-front.jpg',
        '/uploads/cars/mahindra-xuv700-detail.jpg',
      ],
      sellerName: 'Rohan Kapoor',
      sellerPhone: '+91 98450 22310',
      status: 'APPROVED',
      featured: 1,
      views: 342,
      createdAt: hoursAgo(96),
    },
    {
      id: 'car-tata-harrier-2023',
      sellerId: seller2Id,
      brand: 'Tata',
      model: 'Harrier',
      variant: 'XZ+ Dark Edition AT',
      year: 2023,
      price: 1890000,
      kmDriven: 22100,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Delhi NCR',
      color: 'Oberon Black',
      engineCc: 1956,
      powerBhp: 168,
      seats: 5,
      description:
        'Well-kept Tata Harrier XZ+ Dark Edition Automatic with Kryotec 2.0L turbo diesel engine and Hyundai-sourced 6-speed torque converter. Features panoramic sunroof, JBL 9-speaker system, ventilated front seats, and Benecke-Kaliko dark leatherette upholstery.',
      features: [
        'Panoramic Sunroof',
        'Ventilated Front Seats',
        'JBL 9-Speaker Audio',
        'Terrain Response Modes',
        'Cruise Control',
        '6 Airbags',
        'ESP & Traction Control',
      ],
      images: [
        '/uploads/cars/tata-harrier.jpg',
        '/uploads/cars/tata-harrier-front.jpg',
        '/uploads/cars/tata-harrier-detail.jpg',
      ],
      sellerName: 'Priya Nair',
      sellerPhone: '+91 98111 44590',
      status: 'APPROVED',
      featured: 1,
      views: 289,
      createdAt: hoursAgo(72),
    },
    {
      id: 'car-vw-virtus-2023',
      sellerId: seller1Id,
      brand: 'Volkswagen',
      model: 'Virtus',
      variant: 'GT Plus 1.5 TSI DSG',
      year: 2023,
      price: 1625000,
      kmDriven: 14200,
      fuelType: 'Petrol',
      transmission: 'DCT',
      bodyType: 'Sedan',
      ownership: '1st Owner',
      location: 'Mumbai',
      color: 'Wild Cherry Red',
      engineCc: 1498,
      powerBhp: 148,
      seats: 5,
      description:
        'Enthusiast-owned Volkswagen Virtus GT Plus 1.5 TSI EVO with 7-speed DSG dual-clutch transmission and active cylinder deactivation. Covered parking since day one, ceramic coated, zero insurance claims, and extended VW warranty active.',
      features: [
        '1.5L TSI EVO Turbo',
        '7-Speed DSG Paddle Shifters',
        'Electric Sunroof',
        'Ventilated Leatherette Seats',
        '10-inch Wireless CarPlay',
        'Digital Cockpit',
        '6 Airbags',
      ],
      images: [
        '/uploads/cars/vw-virtus.jpg',
        '/uploads/cars/vw-virtus-front.jpg',
        '/uploads/cars/vw-virtus-detail.jpg',
      ],
      sellerName: 'Rohan Kapoor',
      sellerPhone: '+91 98450 22310',
      status: 'APPROVED',
      featured: 1,
      views: 418,
      createdAt: hoursAgo(48),
    },
    {
      id: 'car-maruti-grand-vitara-2024',
      sellerId: seller2Id,
      brand: 'Maruti Suzuki',
      model: 'Grand Vitara',
      variant: 'Alpha+ Intelligent Electric Hybrid',
      year: 2024,
      price: 1740000,
      kmDriven: 9800,
      fuelType: 'Hybrid',
      transmission: 'CVT',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Pune',
      color: 'Celestial Blue Dual Tone',
      engineCc: 1490,
      powerBhp: 114,
      seats: 5,
      description:
        '2024 Maruti Suzuki Grand Vitara Strong Hybrid Alpha+ with e-CVT transmission delivering real-world city economy above 24 km/l. Includes head-up display, 360 camera, panoramic sunroof, wireless charger, and Suzuki Connect telematics.',
      features: [
        'Strong Hybrid EV Mode',
        'Head-Up Display',
        'Panoramic Sunroof',
        '360-Degree Camera',
        'Ventilated Front Seats',
        'Suzuki Connect',
        '6 Airbags',
      ],
      images: [
        '/uploads/cars/maruti-grand-vitara.jpg',
        '/uploads/cars/maruti-grand-vitara-front.jpg',
        '/uploads/cars/maruti-grand-vitara-detail.jpg',
      ],
      sellerName: 'Priya Nair',
      sellerPhone: '+91 98111 44590',
      status: 'APPROVED',
      featured: 1,
      views: 264,
      createdAt: hoursAgo(18),
    },
    {
      id: 'car-mahindra-xuv700-petrol-2022',
      sellerId: seller2Id,
      brand: 'Mahindra',
      model: 'XUV700',
      variant: 'AX5 Petrol Manual 5-Seater',
      year: 2022,
      price: 1580000,
      kmDriven: 31500,
      fuelType: 'Petrol',
      transmission: 'Manual',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Hyderabad',
      color: 'Midnight Black',
      engineCc: 1997,
      powerBhp: 197,
      seats: 5,
      description:
        'Smooth mStallion 2.0L turbo-petrol Mahindra XUV700 AX5 5-seater with Skyroof, LED headlamps, sequential turn indicators, and AdrenoX dual HD screens. Clean highway-driven car with full service records.',
      features: [
        '2.0L mStallion Turbo Petrol',
        'Panoramic Skyroof',
        'Dual HD Screens',
        'Wireless Android Auto & CarPlay',
        'LED Sequential Indicators',
        '4 Airbags',
      ],
      images: [
        '/uploads/cars/mahindra-xuv700.jpg',
        '/uploads/cars/mahindra-xuv700-detail.jpg',
      ],
      sellerName: 'Priya Nair',
      sellerPhone: '+91 98111 44590',
      status: 'APPROVED',
      featured: 0,
      views: 156,
      createdAt: hoursAgo(8),
    },
    {
      id: 'car-tata-harrier-pending-2022',
      sellerId: seller1Id,
      brand: 'Tata',
      model: 'Harrier',
      variant: 'XT+ Manual',
      year: 2022,
      price: 1495000,
      kmDriven: 34200,
      fuelType: 'Diesel',
      transmission: 'Manual',
      bodyType: 'SUV',
      ownership: '2nd Owner',
      location: 'Chennai',
      color: 'Daytona Grey',
      engineCc: 1956,
      powerBhp: 168,
      seats: 5,
      description:
        'Tata Harrier XT+ Manual with panoramic sunroof, projector headlamps, auto climate control, and recently replaced Continental tyres. Submitted for AutoHub moderation review.',
      features: [
        'Panoramic Sunroof',
        'Auto Climate Control',
        'Push Button Start',
        'Rear Parking Camera',
        'Cruise Control',
      ],
      images: [
        '/uploads/cars/tata-harrier.jpg',
        '/uploads/cars/tata-harrier-front.jpg',
      ],
      sellerName: 'Rohan Kapoor',
      sellerPhone: '+91 98450 22310',
      status: 'PENDING',
      featured: 0,
      views: 12,
      createdAt: hoursAgo(3),
    },
    {
      id: 'car-hyundai-creta-2021',
      sellerId: seller1Id,
      brand: 'Hyundai',
      model: 'Creta',
      variant: 'SX 1.5 Petrol IVT',
      year: 2021,
      price: 1285000,
      kmDriven: 29400,
      fuelType: 'Petrol',
      transmission: 'CVT',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Bengaluru',
      color: 'Polar White',
      engineCc: 1497,
      powerBhp: 113,
      seats: 5,
      description:
        'Clean Polar White Hyundai Creta SX IVT with full Hyundai service history, panoramic sunroof, BlueLink connected tech, cruise control, and rear view camera. Ideal urban and highway automatic SUV.',
      features: [
        'Panoramic Sunroof',
        'BlueLink Connected Car',
        'Cruise Control',
        'Auto Climate Control',
        'Rear Parking Camera',
        'LED Headlamps',
      ],
      images: [
        '/uploads/cars/hyundai-creta.jpg',
        '/uploads/cars/hyundai-creta-front.jpg',
        '/uploads/cars/hyundai-creta-detail.jpg',
      ],
      sellerName: 'Rohan Kapoor',
      sellerPhone: '+91 98450 22310',
      status: 'APPROVED',
      featured: 1,
      views: 215,
      createdAt: hoursAgo(14),
    },
    {
      id: 'car-honda-city-2022',
      sellerId: seller2Id,
      brand: 'Honda',
      model: 'City',
      variant: 'RS 1.5 i-VTEC CVT',
      year: 2022,
      price: 1190000,
      kmDriven: 21800,
      fuelType: 'Petrol',
      transmission: 'CVT',
      bodyType: 'Hatchback',
      ownership: '1st Owner',
      location: 'Mumbai',
      color: 'Ignite Red Metallic',
      engineCc: 1498,
      powerBhp: 119,
      seats: 5,
      description:
        'Sporty Ignite Red Honda City RS with blacked-out RS trim, paddle shifters, Honda LaneWatch camera, Ultra Seats versatility, and smooth i-VTEC CVT powertrain.',
      features: [
        'Paddle Shifters',
        'Honda LaneWatch',
        'LED Projector Headlamps',
        'Keyless Entry & Push Start',
        'Apple CarPlay & Android Auto',
        '6 Airbags',
      ],
      images: [
        '/uploads/cars/honda-city.jpg',
        '/uploads/cars/honda-city-front.jpg',
        '/uploads/cars/honda-city-detail.jpg',
      ],
      sellerName: 'Priya Nair',
      sellerPhone: '+91 98111 44590',
      status: 'APPROVED',
      featured: 0,
      views: 184,
      createdAt: hoursAgo(11),
    },
    {
      id: 'car-toyota-fortuner-2022',
      sellerId: seller1Id,
      brand: 'Toyota',
      model: 'Fortuner',
      variant: '2.8 4x2 Diesel AT',
      year: 2022,
      price: 3690000,
      kmDriven: 27600,
      fuelType: 'Diesel',
      transmission: 'Automatic',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Delhi NCR',
      color: 'Pearl White',
      engineCc: 2755,
      powerBhp: 201,
      seats: 7,
      description:
        'Immaculate Pearl White Toyota Fortuner 2.8 Diesel Automatic with 201 bhp, ventilated front seats, JBL 11-speaker audio, powered tailgate, and complete Toyota authorized service records.',
      features: [
        '2.8L GD Turbo Diesel',
        'Powered Tailgate',
        'Ventilated Leather Seats',
        'JBL 11-Speaker Audio',
        '7 Airbags',
        'Hill Assist & VSC',
      ],
      images: [
        '/uploads/cars/toyota-fortuner.jpg',
        '/uploads/cars/toyota-fortuner-front.jpg',
        '/uploads/cars/toyota-fortuner-detail.jpg',
      ],
      sellerName: 'Rohan Kapoor',
      sellerPhone: '+91 98450 22310',
      status: 'APPROVED',
      featured: 1,
      views: 492,
      createdAt: hoursAgo(6),
    },
    {
      id: 'car-kia-seltos-2024',
      sellerId: seller2Id,
      brand: 'Kia',
      model: 'Seltos',
      variant: 'X-Line 1.5 Turbo DCT',
      year: 2024,
      price: 1840000,
      kmDriven: 7400,
      fuelType: 'Petrol',
      transmission: 'DCT',
      bodyType: 'SUV',
      ownership: '1st Owner',
      location: 'Pune',
      color: 'Glacier White Pearl',
      engineCc: 1482,
      powerBhp: 158,
      seats: 5,
      description:
        'Near-new 2024 Kia Seltos 1.5 Turbo GDi 7-Speed DCT with dual 10.25-inch curved panoramic displays, Level-2 ADAS, Bose 8-speaker audio, dual-zone climate control, and panoramic sunroof.',
      features: [
        '1.5L Turbo GDi 158 bhp',
        'ADAS Level 2',
        'Bose 8-Speaker Audio',
        'Panoramic Sunroof',
        '360-Degree Camera',
        'Ventilated Seats',
        '6 Airbags',
      ],
      images: [
        '/uploads/cars/kia-seltos.jpg',
        '/uploads/cars/kia-seltos-front.jpg',
        '/uploads/cars/kia-seltos-detail.jpg',
      ],
      sellerName: 'Priya Nair',
      sellerPhone: '+91 98111 44590',
      status: 'APPROVED',
      featured: 1,
      views: 301,
      createdAt: hoursAgo(4),
    },
  ];

  for (const car of seededCars) {
    insertCar.run(
      car.id,
      car.sellerId,
      car.brand,
      car.model,
      car.variant,
      car.year,
      car.price,
      car.kmDriven,
      car.fuelType,
      car.transmission,
      car.bodyType,
      car.ownership,
      car.location,
      car.color,
      car.engineCc,
      car.powerBhp,
      car.seats,
      car.description,
      JSON.stringify(car.features),
      JSON.stringify(car.images),
      car.sellerName,
      car.sellerPhone,
      car.status,
      null,
      car.featured,
      car.views,
      car.createdAt,
      car.createdAt
    );
  }

  // Seed sample wishlist for buyer
  db.prepare('INSERT INTO wishlists (userId, carId, createdAt) VALUES (?, ?, ?)').run(
    buyerId,
    'car-vw-virtus-2023',
    hoursAgo(12)
  );
  db.prepare('INSERT INTO wishlists (userId, carId, createdAt) VALUES (?, ?, ?)').run(
    buyerId,
    'car-mahindra-xuv700-2023',
    hoursAgo(10)
  );

  // Seed sample enquiry
  db.prepare(`
    INSERT INTO enquiries (id, carId, buyerId, sellerId, buyerName, buyerEmail, buyerPhone, message, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'enq-seed-001',
    'car-vw-virtus-2023',
    buyerId,
    seller1Id,
    'Siddharth Verma',
    'buyer@autohub.in',
    '+91 97654 88120',
    'Hi Rohan, is the Virtus GT Plus available for a test drive this Saturday morning? Also please share if extended warranty is transferable.',
    'NEW',
    hoursAgo(6)
  );

  logActivity(adminId, 'Aarav Mehta', 'APPROVED_LISTING', 'CAR', 'car-mahindra-xuv700-2023', 'Verified listing photos and specs');
  logActivity(adminId, 'Aarav Mehta', 'APPROVED_LISTING', 'CAR', 'car-maruti-grand-vitara-2024', 'Approved 2024 Grand Vitara Hybrid');
  logActivity(seller1Id, 'Rohan Kapoor', 'SUBMITTED_LISTING', 'CAR', 'car-tata-harrier-pending-2022', 'New listing awaiting moderation');
}
