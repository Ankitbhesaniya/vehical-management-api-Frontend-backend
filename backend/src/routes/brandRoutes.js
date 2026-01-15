import express from 'express';
import {
  createBrand,
  getAllBrands,
  getBrand,
  updateBrand,
  deleteBrand
} from '../controllers/brandController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize, adminOnly, adminOrDealer } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validator.js';
import { uploadBrandLogo, handleUploadError } from '../middlewares/uploadMiddleware.js';
import { createBrandSchema, updateBrandSchema } from '../schemas/brandSchema.js';

const router = express.Router();

// Public routes
router.get('/', getAllBrands);
router.get('/:id', getBrand);

// Protected routes - ADMIN and DEALER can create/update
router.post(
  '/',
  authenticate,
  adminOrDealer,
  uploadBrandLogo,
  handleUploadError,
  validate(createBrandSchema),
  createBrand
);

router.put(
  '/:id',
  authenticate,
  adminOrDealer,
  uploadBrandLogo,
  handleUploadError,
  validate(updateBrandSchema),
  updateBrand
);

// Protected routes - Only ADMIN can delete
router.delete('/:id', authenticate, adminOnly, deleteBrand);

export default router;