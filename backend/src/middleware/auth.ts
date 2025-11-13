import jwt from 'jsonwebtoken';
import { Response, NextFunction } from 'express';
import User from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { CustomRequest } from '../types';

export const authenticate = asyncHandler(async (req: CustomRequest, _res: Response, next: NextFunction) => {
  // Try session-based authentication first
  if (req.session && req.session.userId) {
    const user = await User.findById(req.session.userId).select('-password');
    if (user) {
      req.user = user;
      return next();
    }
  }

  // Fall back to JWT authentication
  const authHeader = req.header('Authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    throw ApiError.unauthorized('No token or session provided, authentication required');
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw ApiError.internal('JWT_SECRET is not configured');
    }

    const decoded = jwt.verify(token, secret) as { userId: string };
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    req.user = user;
    next();
  } catch (error: any) {
    // Handle JWT-specific errors
    if (error.name === 'JsonWebTokenError') {
      throw ApiError.unauthorized('Invalid token');
    }
    if (error.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Token expired');
    }
    // Re-throw if it's already an ApiError
    if (error instanceof ApiError) {
      throw error;
    }
    // Otherwise, it's an unexpected error
    throw ApiError.internal('Authentication error');
  }
});

