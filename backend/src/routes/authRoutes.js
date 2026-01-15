import express from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  getMe,
  logoutAll
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validator.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '../schemas/authSchema.js';

const router = express.Router();

// Public routes
router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh-token', validate(refreshTokenSchema), refreshToken);

// Protected routes
router.use(authenticate);
router.get('/me', getMe);
router.post('/logout', logout);
router.post('/logout-all', logoutAll);

export default router;