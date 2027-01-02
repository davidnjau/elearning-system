import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";

export const Route = createFileRoute("/cohorts")({
  beforeLoad: ({ context, location }) => {
    // notFound()/redirect() return plain options objects by design, not Errors — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  component: CohortsLayout,
});

function CohortsLayout() {
  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <Outlet />
      </section>
    </AppPageFrame>
  );
}
