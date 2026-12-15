import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { ACCESS_COOKIE, verifyAccessToken } from '../utils/jwt.js';
import { AppError } from '../utils/apiResponse.js';
import type { SafeUser } from '../types/index.js';

export async function attachUser(req: Request, _res: Response, next: NextFunction) {
  const cookieToken = req.cookies?.[ACCESS_COOKIE];
  const headerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;
  const token = cookieToken || headerToken;

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        profileImage: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    req.user = user && user.status === 'ACTIVE' ? (user as SafeUser) : null;
  } catch {
    req.user = null;
  }
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError('Authentication required. Please sign in to continue.', 401));
  }
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (req.user.role !== 'ADMIN') {
    return next(new AppError('Administrator privileges required.', 403));
  }
  next();
}

