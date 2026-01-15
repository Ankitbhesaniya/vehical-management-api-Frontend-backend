import { ForbiddenError } from '../utils/errorResponse.js';

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('User not authenticated'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(`Role ${req.user.role} is not authorized to access this resource`)
      );
    }

    next();
  };
};

// Specific role checks
export const adminOnly = authorize('ADMIN');
export const adminOrDealer = authorize('ADMIN', 'DEALER');
export const allRoles = authorize('ADMIN', 'CUSTOMER', 'DEALER');