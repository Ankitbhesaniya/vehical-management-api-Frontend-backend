import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { ErrorResponse } from '../utils/errorResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = file.fieldname === 'logo' 
      ? 'uploads/brands'
      : 'uploads/vehicles';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new ErrorResponse('Only image files (JPEG, JPG, PNG, WebP) are allowed', 400));
  }
};

// Multer instance
const upload = multer({
  storage,
  limits: {
    fileSize: env.MAX_FILE_SIZE // 5MB default
  },
  fileFilter
});

// Export upload middleware
export const uploadBrandLogo = upload.single('logo');
export const uploadVehicleImages = upload.array('images', 10); // Max 10 images

// Error handler for multer
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new ErrorResponse('File size too large. Max 5MB allowed', 400));
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(new ErrorResponse('Unexpected file field', 400));
    }
    return next(new ErrorResponse(err.message, 400));
  }
  next(err);
};