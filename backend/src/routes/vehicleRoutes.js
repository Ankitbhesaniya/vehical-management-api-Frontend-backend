import express from 'express';
import {
  createVehicle,
  getAllVehicles,
  getVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { adminOnly, adminOrDealer } from '../middlewares/roleMiddleware.js';
import { validate } from '../middlewares/validator.js';
import { uploadVehicleImages, handleUploadError } from '../middlewares/uploadMiddleware.js';
import { createVehicleSchema, updateVehicleSchema } from '../schemas/vehicleSchema.js';

const router = express.Router();

// Public routes
router.get('/', getAllVehicles);
router.get('/:id', getVehicle);

// Protected routes - ADMIN and DEALER can create/update
router.post(
  '/',
  authenticate,
  adminOrDealer,
  uploadVehicleImages,
  handleUploadError,
  validate(createVehicleSchema),
  createVehicle
);

router.put(
  '/:id',
  authenticate,
  adminOrDealer,
  uploadVehicleImages,
  handleUploadError,
  validate(updateVehicleSchema),
  updateVehicle
);

// Protected routes - Only ADMIN can delete
router.delete('/:id', authenticate, adminOnly, deleteVehicle);

export default router;