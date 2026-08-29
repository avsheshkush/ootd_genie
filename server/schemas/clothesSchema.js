import { z } from 'zod';

export const ClothingSchema = z.object({
  category: z.enum([
    'top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories', 'unknown'
  ]),
  subtype: z.string().nullable().optional(),
  primary_color: z.string().nullable().optional(),
  pattern: z.enum([
    'solid', 'striped', 'plaid', 'floral', 'graphic', 'polka dot', 'animal print', 'abstract', 'unknown'
  ]).nullable().optional(),
  fit: z.enum([
    'tight', 'regular', 'loose', 'oversized', 'unknown'
  ]).nullable().optional(),
  length: z.enum([
    'cropped', 'short', 'regular', 'long', 'maxi', 'midi', 'unknown'
  ]).nullable().optional(),
  formality: z.enum([
    'casual', 'smart-casual', 'business', 'formal', 'activewear', 'lounge', 'unknown'
  ]).nullable().optional(),
});
