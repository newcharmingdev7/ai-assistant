import express, { Response } from 'express';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middleware/auth';
import * as resumeService from '../services/resumeService';
import { cleanupTempDir } from '../services/latexService';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { ApiResponse } from '../utils/apiResponse';
import { CustomRequest } from '../types';

const router = express.Router();

// @route   POST /api/resume/preview
// @desc    Generate tailored resume preview (PDF as base64)
// @access  Private
router.post('/preview', authenticate, asyncHandler(async (req: CustomRequest, res: Response) => {
  if (!req.user) {
    throw new Error('User not found in request');
  }

  const { jobDescription } = req.body;

  // Generate LaTeX content
  const latexContent = await resumeService.generateLaTeX(
    req.user._id.toString(),
    jobDescription
  );

  // Prepare output directory
  const outputDir = path.join(__dirname, '..', 'temp');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Generate PDF from LaTeX
  const result = await resumeService.generateResumePDF(latexContent, outputDir);

  // Convert PDF buffer to base64 for frontend
  const pdfBase64 = result.pdfBuffer.toString('base64');

  // Clean up temp directory after a delay
  setTimeout(() => {
    cleanupTempDir(result.tempDir);
  }, 60000);

  // Return PDF as base64 and LaTeX content
  const response = ApiResponse.success('Resume preview generated successfully', {
    pdf: pdfBase64,
    latex: latexContent,
  });
  res.status(response.statusCode).json(response);
}));

// @route   POST /api/resume/generate
// @desc    Generate PDF from LaTeX content
// @access  Private
router.post('/generate', authenticate, asyncHandler(async (req: CustomRequest, res: Response) => {
  if (!req.user) {
    throw new Error('User not found in request');
  }

  const { latex } = req.body;

  if (!latex || latex.trim().length === 0) {
    throw ApiError.badRequest('LaTeX content is required');
  }

  // Prepare output directory
  const outputDir = path.join(__dirname, '..', 'temp');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Generate PDF from LaTeX
  const result = await resumeService.generateResumePDF(latex, outputDir);

  // Clean up temp directory after a delay (in production, use a proper cleanup job)
  setTimeout(() => {
    cleanupTempDir(result.tempDir);
  }, 60000); // Clean up after 1 minute

  // Send PDF to frontend
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
  res.setHeader('Content-Length', result.pdfBuffer.length.toString());
  res.send(result.pdfBuffer);
}));

export default router;

