import { z } from "zod";

export const HealthResponseSchema = z.object({
  status: z.enum(["ok", "error"]),
  timestamp: z.iso.datetime(),
  dbConnected: z.boolean(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;
