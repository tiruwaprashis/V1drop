import { AppError } from '../utils/AppError.js';

// requireRole('ADMIN') or requireRole('ADMIN', 'ARTIST') — must follow `authenticate`.
export function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) return next(AppError.unauthorized('Authentication required.'));
    if (!allowedRoles.includes(req.user.role)) {
      return next(AppError.forbidden(`This action requires one of the following roles: ${allowedRoles.join(', ')}.`));
    }
    next();
  };
}

// Lets an owner OR an admin through (e.g. an artist editing their own track,
// or an admin editing anyone's). `getOwnerId` receives (req) and returns the
// resource owner's user id.
export function requireOwnerOrAdmin(getOwnerId) {
  return function (req, res, next) {
    if (!req.user) return next(AppError.unauthorized('Authentication required.'));
    if (req.user.role === 'ADMIN') return next();
    const ownerId = getOwnerId(req);
    if (req.user.id !== ownerId) {
      return next(AppError.forbidden('You do not have permission to modify this resource.'));
    }
    next();
  };
}
