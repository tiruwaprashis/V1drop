import { z } from 'zod';

export const createTrackSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(120),
  description: z.string().trim().max(1000).optional().default(''),
  lyrics: z.string().trim().max(5000).optional().nullable(),
  tags: z.array(z.string().trim().toLowerCase().max(30)).max(6).optional().default([]),
  audioUrl: z.string().trim().url('audioUrl must be a valid URL (Supabase Storage public URL).'),
  coverColor: z.string().trim().max(20).optional().default('#FF8A3D'),
  duration: z.number().int().nonnegative().optional().default(0),
});

export const updateTrackSchema = createTrackSchema.partial();

export const listTracksQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'flagged']).transform((v) => v.toUpperCase()).optional(),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(['new', 'oldest', 'plays']).optional(),
  artistId: z.string().trim().optional(),
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1),
});

export const voteSchema = z.object({
  type: z.enum(['up', 'down']).transform((v) => v.toUpperCase()),
});
