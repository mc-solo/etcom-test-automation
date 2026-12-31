import { z } from 'zod';

/**
 * Contract checks: the fields clients actually depend on,
 * with types. Extra fields are allowed so adding a field
 * to the API does not break every test, but removing or
 * retyping a depended-on field fails loudly.
 */
export const productSchema = z.looseObject({
  id: z.number(),
  slug: z.string().min(1),
  public_id: z.string().min(1),
  title: z.string().min(1),
  price: z.number(),
  currency: z.literal('ETB'),
  location: z.string(),
  views_count: z.number(),
  days_remaining: z.number().nullable(),
  is_expired: z.boolean(),
});

export const categorySchema = z.looseObject({
  id: z.number(),
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const userSchema = z.looseObject({
  id: z.number(),
  name: z.string().min(1),
  role: z.enum(['user', 'moderator', 'admin']),
  roles: z.array(z.string()),
});

export const paginationMetaSchema = z.looseObject({
  current_page: z.number(),
  per_page: z.number(),
  total: z.number(),
  last_page: z.number(),
});

export const errorSchema = z.looseObject({
  message: z.string().min(1),
});
