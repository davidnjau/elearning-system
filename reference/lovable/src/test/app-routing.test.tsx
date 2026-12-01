import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("matches the learner dashboard", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dashboard").at(-1)?.routeId).toBe("/dashboard");
  });
  it("matches the player and new learning pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/learn/climate-smart-farming").at(-1)?.routeId).toBe("/learn/$slug");
    expect(router.matchRoutes("/certificates").at(-1)?.routeId).toBe("/certificates");
    expect(router.matchRoutes("/verify").at(-1)?.routeId).toBe("/verify");
    expect(router.matchRoutes("/verify/SAMPLE-amina-community-composting").at(-1)?.routeId).toBe(
      "/verify_/$id",
    );
    expect(router.matchRoutes("/community").at(-1)?.routeId).toBe("/community");
    expect(router.matchRoutes("/instructors").at(-1)?.routeId).toBe("/instructors");
    expect(router.matchRoutes("/instructors/amina-wekesa").at(-1)?.routeId).toBe(
      "/instructors_/$slug",
    );
  });
});
