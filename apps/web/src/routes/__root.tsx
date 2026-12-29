import type { MeResponse } from "@centop/contracts";
import { Button, Toaster } from "@centop/ui";
import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, Link, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AppPageFrame } from "../components/app-page-frame.js";
import { meQueryOptions } from "../features/auth/hooks/use-me.js";
import { platformSettingsQueryOptions } from "../features/platform/hooks/use-platform-settings.js";
import appCss from "../styles/app.css?url";

export interface RouterContext {
  queryClient: QueryClient;
  user: MeResponse | null;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CENTOP Academy" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  beforeLoad: async ({ context }) => {
    const [user] = await Promise.all([
      context.queryClient.query(meQueryOptions),
      context.queryClient.query(platformSettingsQueryOptions),
    ]);
    return { user };
  },
  notFoundComponent: RootNotFound,
  errorComponent: RootError,
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Toaster position="top-center" />
        <Scripts />
      </body>
    </html>
  );
}

function RootNotFound() {
  return (
    <AppPageFrame>
      <section className="not-found-course wrap">
        <span className="eyebrow">A little detour</span>
        <h1>This page doesn&apos;t exist.</h1>
        <p>It may have moved, or the link might be out of date.</p>
        <Button asChild>
          <Link to="/">
            <ArrowLeft size={16} /> Back home
          </Link>
        </Button>
      </section>
    </AppPageFrame>
  );
}

function RootError({ error }: { error: unknown }) {
  // TODO(sentry): report `error` once Sentry is wired up.
  console.error(error);

  return (
    <AppPageFrame>
      <section className="not-found-course wrap">
        <span className="eyebrow">Something went wrong</span>
        <h1>We hit a snag loading this page.</h1>
        <p>Try again, or head back to the homepage.</p>
        <Button asChild>
          <Link to="/">
            <ArrowLeft size={16} /> Back home
          </Link>
        </Button>
      </section>
    </AppPageFrame>
  );
}
