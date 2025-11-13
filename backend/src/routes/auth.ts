import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import * as authService from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { CustomRequest } from '../types';

const router = express.Router();

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post(
  '/signup',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const response = ApiResponse.badRequest('Validation failed', { errors: errors.array() });
      res.status(response.statusCode).json(response);
      return;
    }

    const { email, password } = req.body;

    // Call service to sign up user
    const result = await authService.signup({ email, password });

    // Set session
    authService.setSession(req as CustomRequest, result.user.id, result.user.email);

    const response = ApiResponse.created('User created successfully', {
      token: result.token,
      user: result.user,
    });
    res.status(response.statusCode).json(response);
  })
);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const response = ApiResponse.badRequest('Validation failed', { errors: errors.array() });
      res.status(response.statusCode).json(response);
      return;
    }

    const { email, password } = req.body;

    // Call service to login user
    const result = await authService.login({ email, password });

    // Set session
    authService.setSession(req as CustomRequest, result.user.id, result.user.email);

    const response = ApiResponse.success('Login successful', {
      token: result.token,
      user: result.user,
    });
    res.status(response.statusCode).json(response);
  })
);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Public
router.post('/logout', asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(req as CustomRequest);
  const response = ApiResponse.success('Logout successful');
  res.status(response.statusCode).json(response);
}));

export default router;

