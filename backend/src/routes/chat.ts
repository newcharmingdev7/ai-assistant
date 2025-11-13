import express, { Response } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiResponse } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';
import { CustomRequest } from '../types';
import * as chatService from '../services/chatService';

const router = express.Router();

// @route   POST /api/chat/refine
// @desc    Refine a draft chat message using AI and a native sample
// @access  Private
router.post(
  '/refine',
  authenticate,
  asyncHandler(async (req: CustomRequest, res: Response) => {
    const { draft } = req.body;

    if (typeof draft !== 'string') {
      throw ApiError.badRequest('Draft chat message must be a string');
    }

    const result = await chatService.refineChat(draft);

    const response = ApiResponse.success('Chat refined successfully', result);
    res.status(response.statusCode).json(response);
  })
);

export default router;


