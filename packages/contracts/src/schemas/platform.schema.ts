import { z } from "zod";

/// Public — every page needs this to render the header/footer brand mark,
/// signed in or not.
export const PlatformSettingsSchema = z.object({
  name: z.string(),
  logoUrl: z.string().nullable(),
});
export type PlatformSettingsValue = z.infer<typeof PlatformSettingsSchema>;

export const UpdatePlatformSettingsRequestSchema = z.object({
  name: z.string().min(1).optional(),
  logoUrl: z.string().nullable().optional(),
});
export type UpdatePlatformSettingsRequest = z.infer<typeof UpdatePlatformSettingsRequestSchema>;
