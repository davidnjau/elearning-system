import type { MeResponse } from "@centop/contracts";
import { FeatureHeading } from "@centop/ui";
import { redirect } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";

/// Shared by every /admin/* route's beforeLoad — same redirect-when-signed-out
/// check as teach.tsx, extracted since three admin routes need it identically.
export function requireSignedIn(
  context: { user: MeResponse | null },
  location: { href: string },
): void {
  // redirect() returns a plain options object by design, not an Error — TanStack Router's own API.
  // eslint-disable-next-line @typescript-eslint/only-throw-error
  if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
}

export function AdminOnlyFallback() {
  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Admins only."
          copy="This area is for CENTOP Academy staff accounts."
        />
      </section>
    </AppPageFrame>
  );
}
