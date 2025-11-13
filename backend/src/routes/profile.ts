import express, { Response } from 'express';
import { authenticate } from '../middleware/auth';
import * as profileService from '../services/profileService';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { CustomRequest } from '../types';

const router = express.Router();

// @route   GET /api/profile
// @desc    Get user profile
// @access  Private
router.get('/', authenticate, asyncHandler(async (req: CustomRequest, res: Response) => {
  if (!req.user) {
    throw new Error('User not found in request');
  }
  const user = await profileService.getProfile(req.user._id.toString());
  const response = ApiResponse.success('Profile retrieved successfully', user);
  return res.status(response.statusCode).json(response);
}));

// @route   PUT /api/profile
// @desc    Update user profile
// @access  Private
router.put('/', authenticate, asyncHandler(async (req: CustomRequest, res: Response) => {
  if (!req.user) {
    throw new Error('User not found in request');
  }
  const user = await profileService.updateProfile(req.user._id.toString(), req.body);
  const response = ApiResponse.success('Profile updated successfully', user);
  return res.status(response.statusCode).json(response);
}));

export default router;

