import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { db, initDatabase, seedDatabaseIfEmpty, logActivity } from './db.ts';
import {
  attachUser,
  requireAuth,
  requireAdmin,
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
} from './auth.ts';
import {
  hydrateCar,
  estimateCarPrice,
  getSmartRecommendations,
  queryAiAssistant,
  type CarRow,
} from './ai.ts';

initDatabase();
seedDatabaseIfEmpty();

const app = express();
const PORT = Number(process.env.PORT || 3001);

const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads', 'cars');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `car-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
  },
});

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(attachUser);
app.use('/uploads', express.static(path.resolve(process.cwd(), 'public', 'uploads')));

// ---------------------------------------------------------------------------
// HEALTH
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'autohub-api', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// AUTH ROUTES
// ---------------------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone = '', city = '' } = req.body || {};
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const id = `usr-${crypto.randomUUID().slice(0, 12)}`;
  const createdAt = new Date().toISOString();
  const passwordHash = bcrypt.hashSync(password, 10);

  db.prepare(`
    INSERT INTO users (id, name, email, passwordHash, phone, city, role, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, 'USER', 'ACTIVE', ?)
  `).run(id, name.trim(), normalizedEmail, passwordHash, String(phone).trim(), String(city).trim(), createdAt);

  logActivity(id, name.trim(), 'USER_REGISTERED', 'USER', id, normalizedEmail);

  const token = signAuthToken(id, 'USER');
  setAuthCookie(res, token);

  res.status(201).json({
    user: {
      id,
      name: name.trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      city: String(city).trim(),
      role: 'USER',
      status: 'ACTIVE',
      createdAt,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(normalizedEmail) as (Record<string, unknown> & { passwordHash: string; status: string; id: string; role: string }) | undefined;

  if (!row || !bcrypt.compareSync(String(password), row.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (row.status !== 'ACTIVE') {
    return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
  }

  const token = signAuthToken(row.id, row.role);
  setAuthCookie(res, token);

  const { passwordHash: _pw, ...safeUser } = row;
  res.json({ user: safeUser });
});

app.post('/api/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  res.json({ user: req.user || null });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  const { name, phone, city, currentPassword, newPassword } = req.body || {};
  const user = req.user!;

  const nextName = typeof name === 'string' && name.trim().length >= 2 ? name.trim() : user.name;
  const nextPhone = typeof phone === 'string' ? phone.trim() : user.phone;
  const nextCity = typeof city === 'string' ? city.trim() : user.city;

  if (newPassword) {
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const row = db.prepare('SELECT passwordHash FROM users WHERE id = ?').get(user.id) as { passwordHash: string };
    if (!currentPassword || !bcrypt.compareSync(String(currentPassword), row.passwordHash)) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    const nextHash = bcrypt.hashSync(newPassword, 10);
    db.prepare('UPDATE users SET name = ?, phone = ?, city = ?, passwordHash = ? WHERE id = ?').run(
      nextName,
      nextPhone,
      nextCity,
      nextHash,
      user.id
    );
  } else {
    db.prepare('UPDATE users SET name = ?, phone = ?, city = ? WHERE id = ?').run(
      nextName,
      nextPhone,
      nextCity,
      user.id
    );
  }

  const updated = db
    .prepare('SELECT id, name, email, phone, city, role, status, createdAt FROM users WHERE id = ?')
    .get(user.id);
  res.json({ user: updated });
});

// ---------------------------------------------------------------------------
// UPLOAD ROUTE
// ---------------------------------------------------------------------------
app.post('/api/upload', requireAuth, (req, res) => {
  upload.array('images', 8)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Please select at least one image file.' });
    }
    const urls = files.map((f) => `/uploads/cars/${f.filename}`);
    res.status(201).json({ urls });
  });
});

// ---------------------------------------------------------------------------
// PUBLIC CARS & METADATA ROUTES
// ---------------------------------------------------------------------------
app.get('/api/cars/stats', (_req, res) => {
  const approvedCount = (
    db.prepare(`SELECT COUNT(*) as c FROM cars WHERE status = 'APPROVED'`).get() as { c: number }
  ).c;
  const brandCount = (
    db.prepare(`SELECT COUNT(DISTINCT brand) as c FROM cars WHERE status = 'APPROVED'`).get() as { c: number }
  ).c;
  const cityCount = (
    db.prepare(`SELECT COUNT(DISTINCT location) as c FROM cars WHERE status = 'APPROVED'`).get() as { c: number }
  ).c;
  const enquiriesCount = (db.prepare(`SELECT COUNT(*) as c FROM enquiries`).get() as { c: number }).c;
  const sellersCount = (db.prepare(`SELECT COUNT(*) as c FROM users`).get() as { c: number }).c;

  res.json({
    approvedListings: approvedCount,
    brandsAvailable: brandCount,
    citiesCovered: cityCount,
    enquiriesCount,
    registeredMembers: sellersCount,
  });
});

app.get('/api/cars/mine', requireAuth, (req, res) => {
  const rows = db
    .prepare(`SELECT * FROM cars WHERE sellerId = ? ORDER BY createdAt DESC`)
    .all(req.user!.id) as unknown as CarRow[];

  const enqStmt = db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE carId = ?`);
  const cars = rows.map((r) => ({
    ...hydrateCar(r),
    enquiryCount: (enqStmt.get(r.id) as { c: number }).c,
  }));

  res.json({ cars });
});

app.get('/api/cars', (req, res) => {
  const {
    search = '',
    brand = '',
    model = '',
    minPrice = '',
    maxPrice = '',
    minYear = '',
    maxYear = '',
    fuelType = '',
    transmission = '',
    maxKm = '',
    ownership = '',
    location = '',
    bodyType = '',
    featured = '',
    sort = 'recent',
    page = '1',
    limit = '12',
  } = req.query as Record<string, string>;

  const where: string[] = [`status = 'APPROVED'`];
  const args: (string | number)[] = [];

  if (search.trim()) {
    where.push(`(LOWER(brand) LIKE ? OR LOWER(model) LIKE ? OR LOWER(variant) LIKE ? OR LOWER(location) LIKE ?)`);
    const q = `%${search.trim().toLowerCase()}%`;
    args.push(q, q, q, q);
  }
  if (brand && brand !== 'All') {
    where.push(`LOWER(brand) = LOWER(?)`);
    args.push(brand.trim());
  }
  if (model && model !== 'All') {
    where.push(`LOWER(model) LIKE LOWER(?)`);
    args.push(`%${model.trim()}%`);
  }
  if (minPrice && !Number.isNaN(Number(minPrice))) {
    where.push(`price >= ?`);
    args.push(Number(minPrice));
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    where.push(`price <= ?`);
    args.push(Number(maxPrice));
  }
  if (minYear && !Number.isNaN(Number(minYear))) {
    where.push(`year >= ?`);
    args.push(Number(minYear));
  }
  if (maxYear && !Number.isNaN(Number(maxYear))) {
    where.push(`year <= ?`);
    args.push(Number(maxYear));
  }
  if (fuelType && fuelType !== 'All') {
    where.push(`LOWER(fuelType) = LOWER(?)`);
    args.push(fuelType.trim());
  }
  if (transmission && transmission !== 'All') {
    if (transmission.toLowerCase() === 'automatic') {
      where.push(`transmission IN ('Automatic', 'DCT', 'CVT', 'AMT')`);
    } else {
      where.push(`LOWER(transmission) = LOWER(?)`);
      args.push(transmission.trim());
    }
  }
  if (maxKm && !Number.isNaN(Number(maxKm))) {
    where.push(`kmDriven <= ?`);
    args.push(Number(maxKm));
  }
  if (ownership && ownership !== 'All') {
    where.push(`LOWER(ownership) = LOWER(?)`);
    args.push(ownership.trim());
  }
  if (location && location !== 'All') {
    where.push(`LOWER(location) LIKE LOWER(?)`);
    args.push(`%${location.trim()}%`);
  }
  if (bodyType && bodyType !== 'All') {
    where.push(`LOWER(bodyType) = LOWER(?)`);
    args.push(bodyType.trim());
  }
  if (featured === '1' || featured === 'true') {
    where.push(`featured = 1`);
  }

  let orderBy = 'createdAt DESC';
  if (sort === 'price_asc') orderBy = 'price ASC';
  else if (sort === 'price_desc') orderBy = 'price DESC';
  else if (sort === 'km_asc') orderBy = 'kmDriven ASC';
  else if (sort === 'year_desc') orderBy = 'year DESC, createdAt DESC';

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const offset = (pageNum - 1) * limitNum;

  const whereSql = where.join(' AND ');
  const totalRow = db
    .prepare(`SELECT COUNT(*) as total FROM cars WHERE ${whereSql}`)
    .get(...args) as { total: number };

  const rows = db
    .prepare(`SELECT * FROM cars WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...args, limitNum, offset) as unknown as CarRow[];

  // Filter metadata across all approved cars
  const brandCounts = db
    .prepare(`SELECT brand, COUNT(*) as count FROM cars WHERE status = 'APPROVED' GROUP BY brand ORDER BY count DESC`)
    .all() as Array<{ brand: string; count: number }>;

  const modelsByBrandRows = db
    .prepare(`SELECT DISTINCT brand, model FROM cars WHERE status = 'APPROVED' ORDER BY brand, model`)
    .all() as Array<{ brand: string; model: string }>;

  const locations = (
    db.prepare(`SELECT DISTINCT location FROM cars WHERE status = 'APPROVED' ORDER BY location`).all() as Array<{
      location: string;
    }>
  ).map((r) => r.location);

  res.json({
    cars: rows.map(hydrateCar),
    total: totalRow.total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.max(1, Math.ceil(totalRow.total / limitNum)),
    brandCounts,
    models: modelsByBrandRows,
    locations,
  });
});

app.get('/api/cars/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id) as CarRow | undefined;
  if (!row) {
    return res.status(404).json({ error: 'Vehicle listing not found.' });
  }

  const isOwner = req.user && req.user.id === row.sellerId;
  const isAdmin = req.user && req.user.role === 'ADMIN';
  if (row.status !== 'APPROVED' && !isOwner && !isAdmin) {
    return res.status(404).json({ error: 'Vehicle listing is not publicly available.' });
  }

  if (row.status === 'APPROVED') {
    db.prepare('UPDATE cars SET views = views + 1 WHERE id = ?').run(row.id);
    row.views += 1;
  }

  const similarRows = db
    .prepare(
      `SELECT * FROM cars WHERE status = 'APPROVED' AND id != ? AND (brand = ? OR bodyType = ?) ORDER BY featured DESC, createdAt DESC LIMIT 4`
    )
    .all(row.id, row.brand, row.bodyType) as unknown as CarRow[];

  res.json({
    car: hydrateCar(row),
    similarCars: similarRows.map(hydrateCar),
  });
});

app.post('/api/cars', requireAuth, (req, res) => {
  const b = req.body || {};
  const required = ['brand', 'model', 'variant', 'year', 'price', 'kmDriven', 'fuelType', 'transmission', 'bodyType', 'ownership', 'location', 'color', 'description'];
  for (const field of required) {
    if (b[field] === undefined || b[field] === null || String(b[field]).trim() === '') {
      return res.status(400).json({ error: `Missing required field: ${field}` });
    }
  }

  const year = Number(b.year);
  const price = Number(b.price);
  const kmDriven = Number(b.kmDriven);
  if (Number.isNaN(year) || year < 1995 || year > new Date().getFullYear() + 1) {
    return res.status(400).json({ error: 'Please enter a valid manufacturing year.' });
  }
  if (Number.isNaN(price) || price < 50000) {
    return res.status(400).json({ error: 'Asking price must be at least ₹50,000.' });
  }
  if (Number.isNaN(kmDriven) || kmDriven < 0) {
    return res.status(400).json({ error: 'Kilometres driven cannot be negative.' });
  }

  const images = Array.isArray(b.images) ? b.images.filter((u: unknown) => typeof u === 'string' && u.trim()) : [];
  if (images.length === 0) {
    return res.status(400).json({ error: 'Please upload at least one photograph of your vehicle.' });
  }

  const features = Array.isArray(b.features)
    ? b.features.filter((f: unknown) => typeof f === 'string' && f.trim())
    : [];

  const sellerName = String(b.sellerName || req.user!.name).trim();
  const sellerPhone = String(b.sellerPhone || req.user!.phone || '').trim();
  if (!sellerPhone || sellerPhone.length < 7) {
    return res.status(400).json({ error: 'Please provide a valid seller contact phone number.' });
  }

  const id = `car-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  // Business rule: new listings ALWAYS start as PENDING
  db.prepare(`
    INSERT INTO cars (
      id, sellerId, brand, model, variant, year, price, kmDriven,
      fuelType, transmission, bodyType, ownership, location, color,
      engineCc, powerBhp, seats, description, featuresJson, imagesJson,
      sellerName, sellerPhone, status, rejectionReason, featured, views,
      createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', NULL, 0, 0, ?, ?)
  `).run(
    id,
    req.user!.id,
    String(b.brand).trim(),
    String(b.model).trim(),
    String(b.variant).trim(),
    year,
    price,
    kmDriven,
    String(b.fuelType).trim(),
    String(b.transmission).trim(),
    String(b.bodyType).trim(),
    String(b.ownership).trim(),
    String(b.location).trim(),
    String(b.color).trim(),
    Number(b.engineCc) || 1498,
    Number(b.powerBhp) || 115,
    Number(b.seats) || 5,
    String(b.description).trim(),
    JSON.stringify(features),
    JSON.stringify(images),
    sellerName,
    sellerPhone,
    now,
    now
  );

  logActivity(
    req.user!.id,
    req.user!.name,
    'SUBMITTED_LISTING',
    'CAR',
    id,
    `${b.year} ${b.brand} ${b.model} submitted for moderation`
  );

  const created = db.prepare('SELECT * FROM cars WHERE id = ?').get(id) as unknown as CarRow;
  res.status(201).json({ car: hydrateCar(created) });
});

app.patch('/api/cars/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id) as CarRow | undefined;
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (existing.sellerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'You can only edit your own listings.' });
  }

  const b = req.body || {};
  const nextStatus =
    b.status === 'SOLD' || b.status === 'ARCHIVED'
      ? b.status
      : req.user!.role === 'ADMIN' && b.status
      ? b.status
      : 'PENDING';

  const price = b.price !== undefined ? Number(b.price) : existing.price;
  const kmDriven = b.kmDriven !== undefined ? Number(b.kmDriven) : existing.kmDriven;
  const location = b.location ? String(b.location).trim() : existing.location;
  const description = b.description ? String(b.description).trim() : existing.description;
  const variant = b.variant ? String(b.variant).trim() : existing.variant;
  const imagesJson = Array.isArray(b.images) && b.images.length > 0 ? JSON.stringify(b.images) : existing.imagesJson;
  const featuresJson = Array.isArray(b.features) ? JSON.stringify(b.features) : existing.featuresJson;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE cars
    SET price = ?, kmDriven = ?, location = ?, description = ?, variant = ?,
        imagesJson = ?, featuresJson = ?, status = ?, rejectionReason = NULL, updatedAt = ?
    WHERE id = ?
  `).run(price, kmDriven, location, description, variant, imagesJson, featuresJson, nextStatus, now, existing.id);

  logActivity(req.user!.id, req.user!.name, 'UPDATED_LISTING', 'CAR', existing.id, `Status: ${nextStatus}`);

  const updated = db.prepare('SELECT * FROM cars WHERE id = ?').get(existing.id) as unknown as CarRow;
  res.json({ car: hydrateCar(updated) });
});

app.delete('/api/cars/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id) as CarRow | undefined;
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  if (existing.sellerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'You can only delete your own listings.' });
  }

  db.prepare('DELETE FROM cars WHERE id = ?').run(existing.id);
  logActivity(req.user!.id, req.user!.name, 'DELETED_LISTING', 'CAR', existing.id, `${existing.brand} ${existing.model}`);
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// WISHLIST ROUTES
// ---------------------------------------------------------------------------
app.get('/api/wishlist', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.* FROM wishlists w JOIN cars c ON c.id = w.carId WHERE w.userId = ? AND c.status = 'APPROVED' ORDER BY w.createdAt DESC`
    )
    .all(req.user!.id) as unknown as CarRow[];
  res.json({
    cars: rows.map(hydrateCar),
    ids: rows.map((r) => r.id),
  });
});

app.post('/api/wishlist/:carId', requireAuth, (req, res) => {
  const car = db.prepare(`SELECT id FROM cars WHERE id = ? AND status = 'APPROVED'`).get(req.params.carId);
  if (!car) {
    return res.status(404).json({ error: 'Approved vehicle not found.' });
  }
  const exists = db
    .prepare('SELECT 1 FROM wishlists WHERE userId = ? AND carId = ?')
    .get(req.user!.id, req.params.carId);

  let wishlisted = false;
  if (exists) {
    db.prepare('DELETE FROM wishlists WHERE userId = ? AND carId = ?').run(req.user!.id, req.params.carId);
    wishlisted = false;
  } else {
    db.prepare('INSERT INTO wishlists (userId, carId, createdAt) VALUES (?, ?, ?)').run(
      req.user!.id,
      req.params.carId,
      new Date().toISOString()
    );
    wishlisted = true;
  }

  const ids = (
    db.prepare('SELECT carId FROM wishlists WHERE userId = ?').all(req.user!.id) as Array<{ carId: string }>
  ).map((r) => r.carId);

  res.json({ wishlisted, ids });
});

app.delete('/api/wishlist/:carId', requireAuth, (req, res) => {
  db.prepare('DELETE FROM wishlists WHERE userId = ? AND carId = ?').run(req.user!.id, req.params.carId);
  const ids = (
    db.prepare('SELECT carId FROM wishlists WHERE userId = ?').all(req.user!.id) as Array<{ carId: string }>
  ).map((r) => r.carId);
  res.json({ wishlisted: false, ids });
});

// ---------------------------------------------------------------------------
// ENQUIRIES & REPORTS
// ---------------------------------------------------------------------------
app.post('/api/enquiries', (req, res) => {
  const { carId, buyerName, buyerEmail, buyerPhone, message } = req.body || {};
  if (!carId || !buyerName || !buyerEmail || !buyerPhone || !message) {
    return res.status(400).json({ error: 'All enquiry fields are required.' });
  }
  const car = db.prepare(`SELECT * FROM cars WHERE id = ? AND status = 'APPROVED'`).get(carId) as CarRow | undefined;
  if (!car) {
    return res.status(404).json({ error: 'Vehicle listing not found.' });
  }

  const id = `enq-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO enquiries (id, carId, buyerId, sellerId, buyerName, buyerEmail, buyerPhone, message, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?)
  `).run(
    id,
    car.id,
    req.user?.id || null,
    car.sellerId,
    String(buyerName).trim(),
    String(buyerEmail).trim(),
    String(buyerPhone).trim(),
    String(message).trim(),
    now
  );

  logActivity(req.user?.id || null, String(buyerName).trim(), 'SENT_ENQUIRY', 'ENQUIRY', id, `Car: ${car.brand} ${car.model}`);
  res.status(201).json({ ok: true, id });
});

app.get('/api/enquiries', requireAuth, (req, res) => {
  const received = db
    .prepare(
      `SELECT e.*, c.brand, c.model, c.variant, c.year, c.price, c.imagesJson
       FROM enquiries e
       JOIN cars c ON c.id = e.carId
       WHERE e.sellerId = ?
       ORDER BY e.createdAt DESC`
    )
    .all(req.user!.id) as Array<Record<string, unknown>>;

  const sent = db
    .prepare(
      `SELECT e.*, c.brand, c.model, c.variant, c.year, c.price, c.imagesJson, c.sellerName
       FROM enquiries e
       JOIN cars c ON c.id = e.carId
       WHERE e.buyerId = ?
       ORDER BY e.createdAt DESC`
    )
    .all(req.user!.id) as Array<Record<string, unknown>>;

  res.json({ received, sent });
});

app.patch('/api/enquiries/:id', requireAuth, (req, res) => {
  const enq = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(req.params.id) as
    | { id: string; sellerId: string }
    | undefined;
  if (!enq) return res.status(404).json({ error: 'Enquiry not found.' });
  if (enq.sellerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Not authorized to update this enquiry.' });
  }
  const { status } = req.body || {};
  if (!['NEW', 'CONTACTED', 'CLOSED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, enq.id);
  res.json({ ok: true, status });
});

app.post('/api/reports', requireAuth, (req, res) => {
  const { carId, reason, details = '' } = req.body || {};
  if (!carId || !reason) {
    return res.status(400).json({ error: 'Vehicle ID and reason are required.' });
  }
  const car = db.prepare('SELECT id, brand, model FROM cars WHERE id = ?').get(carId) as
    | { id: string; brand: string; model: string }
    | undefined;
  if (!car) return res.status(404).json({ error: 'Vehicle not found.' });

  const id = `rep-${crypto.randomUUID().slice(0, 12)}`;
  db.prepare(`
    INSERT INTO reports (id, carId, reporterId, reason, details, status, createdAt)
    VALUES (?, ?, ?, ?, ?, 'OPEN', ?)
  `).run(id, car.id, req.user!.id, String(reason).trim(), String(details).trim(), new Date().toISOString());

  logActivity(req.user!.id, req.user!.name, 'REPORTED_LISTING', 'REPORT', id, `${car.brand} ${car.model}: ${reason}`);
  res.status(201).json({ ok: true, id });
});

// ---------------------------------------------------------------------------
// AI ROUTES
// ---------------------------------------------------------------------------
app.post('/api/ai/estimate-price', (req, res) => {
  const { brand, model, year, kmDriven, fuelType = 'Petrol', transmission = 'Automatic', ownership = '1st Owner' } =
    req.body || {};
  if (!brand || !model || !year) {
    return res.status(400).json({ error: 'Brand, model, and manufacturing year are required.' });
  }
  const estimate = estimateCarPrice({
    brand: String(brand),
    model: String(model),
    year: Number(year),
    kmDriven: Number(kmDriven || 0),
    fuelType: String(fuelType),
    transmission: String(transmission),
    ownership: String(ownership),
  });
  res.json(estimate);
});

app.get('/api/ai/recommendations', (req, res) => {
  const { budgetMax, fuelType, transmission, bodyType, location } = req.query as Record<string, string>;
  const cars = getSmartRecommendations({
    budgetMax: budgetMax ? Number(budgetMax) : undefined,
    fuelType,
    transmission,
    bodyType,
    location,
    userId: req.user?.id || null,
  });
  res.json({ cars });
});

app.post('/api/ai/assistant', (req, res) => {
  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Please ask a question about the car you are looking for.' });
  }
  const result = queryAiAssistant(prompt.trim());
  res.json(result);
});

// ---------------------------------------------------------------------------
// ADMIN ROUTES (STRICTLY PROTECTED SERVER-SIDE)
// ---------------------------------------------------------------------------
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  const totalListings = (db.prepare('SELECT COUNT(*) as c FROM cars').get() as { c: number }).c;
  const pendingListings = (
    db.prepare(`SELECT COUNT(*) as c FROM cars WHERE status = 'PENDING'`).get() as { c: number }
  ).c;
  const approvedListings = (
    db.prepare(`SELECT COUNT(*) as c FROM cars WHERE status = 'APPROVED'`).get() as { c: number }
  ).c;
  const rejectedListings = (
    db.prepare(`SELECT COUNT(*) as c FROM cars WHERE status = 'REJECTED'`).get() as { c: number }
  ).c;
  const totalEnquiries = (db.prepare('SELECT COUNT(*) as c FROM enquiries').get() as { c: number }).c;
  const openReports = (
    db.prepare(`SELECT COUNT(*) as c FROM reports WHERE status = 'OPEN'`).get() as { c: number }
  ).c;

  const brandBreakdown = db
    .prepare('SELECT brand, COUNT(*) as count FROM cars GROUP BY brand ORDER BY count DESC')
    .all() as Array<{ brand: string; count: number }>;

  const statusBreakdown = db
    .prepare('SELECT status, COUNT(*) as count FROM cars GROUP BY status')
    .all() as Array<{ status: string; count: number }>;

  const activityLogs = db
    .prepare('SELECT * FROM activity_logs ORDER BY createdAt DESC LIMIT 20')
    .all();

  res.json({
    metrics: {
      totalUsers,
      totalListings,
      pendingListings,
      approvedListings,
      rejectedListings,
      totalEnquiries,
      openReports,
    },
    brandBreakdown,
    statusBreakdown,
    activityLogs,
  });
});

app.get('/api/admin/listings', requireAdmin, (req, res) => {
  const { status = 'ALL', search = '' } = req.query as Record<string, string>;
  const where: string[] = ['1=1'];
  const args: string[] = [];

  if (status && status !== 'ALL') {
    where.push('c.status = ?');
    args.push(status);
  }
  if (search.trim()) {
    where.push('(LOWER(c.brand) LIKE ? OR LOWER(c.model) LIKE ? OR LOWER(u.name) LIKE ?)');
    const q = `%${search.trim().toLowerCase()}%`;
    args.push(q, q, q);
  }

  const rows = db
    .prepare(
      `SELECT c.*, u.email as sellerEmail FROM cars c LEFT JOIN users u ON u.id = c.sellerId WHERE ${where.join(
        ' AND '
      )} ORDER BY CASE WHEN c.status = 'PENDING' THEN 0 ELSE 1 END, c.createdAt DESC`
    )
    .all(...args) as unknown as Array<CarRow & { sellerEmail: string }>;

  res.json({
    listings: rows.map((r) => ({ ...hydrateCar(r), sellerEmail: r.sellerEmail })),
  });
});

app.patch('/api/admin/listings/:id/moderate', requireAdmin, (req, res) => {
  const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id) as CarRow | undefined;
  if (!car) return res.status(404).json({ error: 'Listing not found.' });

  const { action, rejectionReason = '', featured } = req.body || {};
  const now = new Date().toISOString();

  if (typeof featured === 'boolean') {
    db.prepare('UPDATE cars SET featured = ?, updatedAt = ? WHERE id = ?').run(featured ? 1 : 0, now, car.id);
    logActivity(req.user!.id, req.user!.name, featured ? 'FEATURED_LISTING' : 'UNFEATURED_LISTING', 'CAR', car.id, `${car.brand} ${car.model}`);
  }

  if (action === 'APPROVE') {
    db.prepare(`UPDATE cars SET status = 'APPROVED', rejectionReason = NULL, updatedAt = ? WHERE id = ?`).run(
      now,
      car.id
    );
    logActivity(req.user!.id, req.user!.name, 'APPROVED_LISTING', 'CAR', car.id, `${car.year} ${car.brand} ${car.model}`);
  } else if (action === 'REJECT') {
    if (!rejectionReason || !String(rejectionReason).trim()) {
      return res.status(400).json({ error: 'Please provide a clear rejection reason for the seller.' });
    }
    db.prepare(`UPDATE cars SET status = 'REJECTED', rejectionReason = ?, featured = 0, updatedAt = ? WHERE id = ?`).run(
      String(rejectionReason).trim(),
      now,
      car.id
    );
    logActivity(req.user!.id, req.user!.name, 'REJECTED_LISTING', 'CAR', car.id, String(rejectionReason).trim());
  }

  const updated = db.prepare('SELECT * FROM cars WHERE id = ?').get(car.id) as unknown as CarRow;
  res.json({ car: hydrateCar(updated) });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const users = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.city, u.role, u.status, u.createdAt,
        (SELECT COUNT(*) FROM cars c WHERE c.sellerId = u.id) as listingCount
       FROM users u ORDER BY u.createdAt DESC`
    )
    .all();
  res.json({ users });
});

app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id) as
    | { id: string; name: string; role: string; status: string }
    | undefined;
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.id === req.user!.id) {
    return res.status(400).json({ error: 'You cannot modify your own active admin role or status.' });
  }

  const { role, status } = req.body || {};
  const nextRole = role === 'ADMIN' || role === 'USER' ? role : target.role;
  const nextStatus = status === 'ACTIVE' || status === 'SUSPENDED' ? status : target.status;

  db.prepare('UPDATE users SET role = ?, status = ? WHERE id = ?').run(nextRole, nextStatus, target.id);
  logActivity(req.user!.id, req.user!.name, 'UPDATED_USER', 'USER', target.id, `${target.name}: role=${nextRole}, status=${nextStatus}`);

  res.json({ ok: true, role: nextRole, status: nextStatus });
});

app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  const enquiries = db
    .prepare(
      `SELECT e.*, c.brand, c.model, c.year, c.sellerName
       FROM enquiries e JOIN cars c ON c.id = e.carId ORDER BY e.createdAt DESC`
    )
    .all();
  res.json({ enquiries });
});

app.get('/api/admin/reports', requireAdmin, (_req, res) => {
  const reports = db
    .prepare(
      `SELECT r.*, c.brand, c.model, c.year, u.name as reporterName
       FROM reports r
       JOIN cars c ON c.id = r.carId
       LEFT JOIN users u ON u.id = r.reporterId
       ORDER BY CASE WHEN r.status = 'OPEN' THEN 0 ELSE 1 END, r.createdAt DESC`
    )
    .all();
  res.json({ reports });
});

app.patch('/api/admin/reports/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!['OPEN', 'RESOLVED', 'DISMISSED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid report status.' });
  }
  db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, req.params.id);
  logActivity(req.user!.id, req.user!.name, 'UPDATED_REPORT', 'REPORT', req.params.id, `Marked ${status}`);
  res.json({ ok: true, status });
});

// ---------------------------------------------------------------------------
// SERVE BUILT FRONTEND IN PRODUCTION
// ---------------------------------------------------------------------------
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`AutoHub API server listening on http://localhost:${PORT}`);
});
