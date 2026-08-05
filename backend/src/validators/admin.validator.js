import { z } from 'zod';

export const verifySchema = z.object({
  verified: z.boolean(),
});

export const moderateTrackSchema = z.object({
  status: z.enum(['pending', 'approved', 'flagged']).transform((v) => v.toUpperCase()),
});

export const adjustPointsSchema = z.object({
  amount: z.number().int().refine((v) => v !== 0, 'Amount cannot be zero.'),
  reason: z.string().trim().max(200).optional(),
});

export const userListQuerySchema = z.object({
  role: z.enum(['admin', 'artist', 'user']).transform((v) => v.toUpperCase()).optional(),
  search: z.string().trim().max(100).optional(),
});
