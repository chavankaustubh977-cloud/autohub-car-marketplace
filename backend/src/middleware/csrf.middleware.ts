import type { Request, Response, NextFunction } from 'express';
import { ACCESS_COOKIE, CSRF_COOKIE } from '../utils/jwt.js';
import { AppError } from '../utils/apiResponse.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const EXEMPT_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
]);

/**
 * Double-submit CSRF protection for cookie-authenticated mutating requests.
 * If a request authenticates via HTTP-only access cookie and carries the CSRF cookie,
 * the client must echo it in `X-CSRF-Token` (or same-origin header).
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  if (!MUTATING_METHODS.has(req.method) || EXEMPT_PATHS.has(req.path)) {
    return next();
  }

  const hasAuthCookie = Boolean(req.cookies?.[ACCESS_COOKIE]);
  const csrfCookie = req.cookies?.[CSRF_COOKIE];
  if (!hasAuthCookie || !csrfCookie) {
    return next();
  }

  const headerToken = req.get('x-csrf-token');
  if (!headerToken || headerToken !== csrfCookie) {
    return next(new AppError('Invalid or missing CSRF token.', 403));
  }

  next();
}

