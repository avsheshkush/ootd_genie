import { z } from 'zod';

export const GenerateOutfitSchema = z.object({
  occasion: z.enum(['daily', 'casual', 'work', 'party', 'date_night', 'formal']),
  time_of_day: z.enum(['morning', 'afternoon', 'evening', 'night']).optional().default('morning'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  city: z.string().optional(),
  manual_climate: z.enum(['hot', 'warm', 'mild', 'cold', 'very_cold']).optional(),
  exclude_item_ids: z.array(z.string().uuid()).optional().default([]),
  exclude_combinations: z.array(z.array(z.string().uuid())).optional().default([])
});
