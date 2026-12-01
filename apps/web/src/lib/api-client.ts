import type { HealthResponse } from "@centop/contracts";
import { createServerFn } from "@tanstack/react-start";

/**
 * Runs server-side only (TanStack Start server function), so it can read
 * API_URL from the server process env without leaking it into the client
 * bundle, and so the web app never talks to the API directly from the
 * browser per the "web is a rendering layer only" rule.
 *
 * Only a type-only import of `@centop/contracts` is used (erased at
 * compile time, per `verbatimModuleSyntax`) — a *value* import of this
 * workspace package from any file that participates in TanStack Start's
 * route/server-fn code-splitting currently fails to resolve in a clean
 * install (pnpm-symlinked workspace packages aren't found by the splitter's
 * satellite Rolldown build). The API already validates/serializes this
 * payload via its own Zod DTO, so the web layer trusts the shared type
 * without re-validating at runtime.
 */
export const fetchHealth = createServerFn({ method: "GET" }).handler(
  async (): Promise<HealthResponse> => {
    const apiUrl = process.env.API_URL ?? "http://localhost:3001";
    const response = await fetch(`${apiUrl}/api/v1/health`);
    if (!response.ok) {
      throw new Error(`Health check failed with status ${String(response.status)}`);
    }
    return (await response.json()) as HealthResponse;
  },
);
