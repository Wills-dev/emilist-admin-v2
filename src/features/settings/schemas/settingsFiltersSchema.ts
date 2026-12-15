import { z } from 'zod';
export const settingsFiltersSchema = z.object({
  search: z.string().trim().max(200).default(''),
});
export type SettingsFilters = z.infer<typeof settingsFiltersSchema>;
