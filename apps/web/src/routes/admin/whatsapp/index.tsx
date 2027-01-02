import { createFileRoute } from "@tanstack/react-router";

import { BroadcastComposer } from "../../../features/admin/whatsapp/components/broadcast-composer.js";
import { BusinessAppSetupGuide } from "../../../features/admin/whatsapp/components/business-app-setup-guide.js";
import { broadcastsQueryOptions } from "../../../features/admin/whatsapp/hooks/use-admin-broadcasts.js";

export const Route = createFileRoute("/admin/whatsapp/")({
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
  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>WhatsApp.</h1>
          <p>Send reminders and new-course offers to learners who've linked WhatsApp.</p>
        </div>
      </div>
      <BroadcastComposer />
      <BusinessAppSetupGuide />
    </>
  );
}
