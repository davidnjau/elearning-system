import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../../features/admin/admin-gate.js";
import { BroadcastComposer } from "../../../features/admin/whatsapp/components/broadcast-composer.js";
import { broadcastsQueryOptions } from "../../../features/admin/whatsapp/hooks/use-admin-broadcasts.js";

export const Route = createFileRoute("/admin/whatsapp/")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(broadcastsQueryOptions);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "WhatsApp · Admin · CENTOP ACADEMY" }] }),
  component: AdminWhatsAppPage,
});

function AdminWhatsAppPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>WhatsApp.</h1>
            <p>Send reminders and new-course offers to learners who've linked WhatsApp.</p>
          </div>
        </div>
        <BroadcastComposer />
      </section>
    </AppPageFrame>
  );
}
