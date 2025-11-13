import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';

interface ErrorWithStatus extends Error {
  statusCode?: number;
  profileCompleted?: boolean;
  latex?: string;
  code?: number;
  keyPattern?: Record<string, unknown>;
  errors?: Record<string, unknown>;
}

export const errorHandler = (err: ErrorWithStatus, _req: Request, res: Response, next: NextFunction): void => {
  console.error('Error:', err);

  // If response already sent, delegate to default Express error handler
  if (res.headersSent) {
    return next(err);
  }

  // Handle ApiError instances
  if (err instanceof ApiError) {
    const errorData: Record<string, any> = {};
    if (process.env.NODE_ENV === 'development' && !err.isOperational) {
      errorData.stack = err.stack;
    }
    if ((err as any).profileCompleted !== undefined) {
      errorData.profileCompleted = (err as any).profileCompleted;
    }
    if ((err as any).latex) {
      errorData.latex = (err as any).latex;
      errorData.pdfError = true;
    }

    const response = new ApiResponse(
      err.statusCode,
      err.message,
      Object.keys(errorData).length > 0 ? errorData : null
    );
    res.status(response.statusCode).json(response);
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const response = ApiResponse.badRequest('Validation error', {
      error: err.message,
      errors: err.errors,
    });
    res.status(response.statusCode).json(response);
    return;
  }

  // Handle MongoDB duplicate key errors
  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
    const response = ApiResponse.badRequest(`${field} already exists`, {
      error: err.message,
    });
    res.status(response.statusCode).json(response);
    return;
  }

  // Handle errors with statusCode (legacy support)
  if (err.statusCode) {
    const errorData: Record<string, any> = {};
    if (process.env.NODE_ENV === 'development') {
      errorData.stack = err.stack;
    }
    if (err.profileCompleted !== undefined) {
      errorData.profileCompleted = err.profileCompleted;
    }
    if (err.latex) {
      errorData.latex = err.latex;
      errorData.pdfError = true;
    }

    const response = new ApiResponse(
      err.statusCode,
      err.message || 'Internal server error',
      Object.keys(errorData).length > 0 ? errorData : null
    );
    res.status(response.statusCode).json(response);
    return;
  }

  // Handle unexpected errors
  const errorData: Record<string, any> = {};
  if (process.env.NODE_ENV === 'development') {
    errorData.stack = err.stack;
  }

  const response = ApiResponse.serverError(
    'Internal server error',
    Object.keys(errorData).length > 0 ? errorData : null
  );
  res.status(response.statusCode).json(response);
};

