import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.url(),
  API_URL: z.url(),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_REFRESH_SECRET: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3001),
  STORAGE_ENDPOINT: z.url(),
  STORAGE_REGION: z.string().min(1),
  STORAGE_FORCE_PATH_STYLE: z.coerce.boolean().default(true),
  STORAGE_ACCESS_KEY_ID_API: z.string().min(1),
  STORAGE_SECRET_ACCESS_KEY_API: z.string().min(1),
  STORAGE_BUCKET_PUBLIC: z.string().min(1),
  /// Where browsers fetch public-bucket objects from — SeaweedFS itself has
  /// no published port in production, so this points at Caddy's /media
  /// proxy there; locally it can point at SeaweedFS's published port directly.
  PUBLIC_MEDIA_BASE_URL: z.url(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${result.error.message}`);
  }
  return result.data;
}
