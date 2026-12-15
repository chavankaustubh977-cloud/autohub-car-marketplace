import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import type { Response, CookieOptions } from 'express';
import { env } from '../config/env.js';

export const ACCESS_COOKIE = 'autohub_access_token';
export const REFRESH_COOKIE = 'autohub_refresh_token';
export const CSRF_COOKIE = 'autohub_csrf_token';

export interface AccessTokenPayload {
  sub: string;
  role: 'USER' | 'ADMIN';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

export function signAccessToken(userId: string, role: 'USER' | 'ADMIN'): string {
  return jwt.sign({ sub: userId, role }, env.JWT_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(userId: string, jti: string): string {
  return jwt.sign({ sub: userId, jti }, env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateRandomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function baseCookieOptions(httpOnly = true): CookieOptions {
  return {
    httpOnly,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
  };
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string
) {
  const csrfToken = generateRandomToken(24);

  res.cookie(ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions(true),
    maxAge: 15 * 60 * 1000,
  });

  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions(true),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  // Readable by frontend JS so it can echo in X-CSRF-Token header (double-submit cookie)
  res.cookie(CSRF_COOKIE, csrfToken, {
    ...baseCookieOptions(false),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return csrfToken;
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(ACCESS_COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
  res.clearCookie(CSRF_COOKIE, { path: '/' });
}

