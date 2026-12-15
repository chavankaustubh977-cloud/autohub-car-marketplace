import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { AppError, sendError } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errors || []);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'Image size exceeds the 5 MB limit.', 400);
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return sendError(res, 'You can upload up to 8 images at once.', 400);
    }
    return sendError(res, err.message, 400);
  }

  // Prisma known error codes
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code?: string }).code;
    if (code === 'P2002') {
      return sendError(res, 'A record with this unique value already exists.', 409);
    }
    if (code === 'P2025') {
      return sendError(res, 'Requested record was not found.', 404);
    }
  }

  if (!env.isProd && !env.isTest) {
    console.error('[AutoHub API Error]', err);
  }

  const message =
    !env.isProd && err instanceof Error
      ? err.message
      : 'Internal server error. Please try again later.';

  return sendError(res, message, 500);
}

