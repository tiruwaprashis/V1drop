import { z } from 'zod';

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, 'Review text is required.').max(2000),
});
