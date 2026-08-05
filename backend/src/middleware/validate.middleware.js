import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

// Usage: validate({ body: signupSchema }) or validate({ params: idParamSchema, query: listQuerySchema })
export function validate(schemas) {
  return function (req, res, next) {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) req.query = schemas.query.parse(req.query);
      if (schemas.params) req.params = schemas.params.parse(req.params);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(AppError.badRequest('Validation failed.', err.flatten()));
      }
      next(err);
    }
  };
}
