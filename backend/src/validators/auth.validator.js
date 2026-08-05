import { z } from 'zod';

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(100),
  // Admin accounts are seeded only — never created through public signup.
  // Frontend sends lowercase ('user' | 'artist'); Prisma's Role enum is uppercase.
  role: z.enum(['user', 'artist']).transform((v) => v.toUpperCase()),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});
