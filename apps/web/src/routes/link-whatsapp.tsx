import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../features/admin/admin-gate.js";
import {
  LINKED_STATUS,
  useWhatsAppQr,
  useWhatsAppSessionStatus,
} from "../features/whatsapp/hooks/use-whatsapp-session.js";

export const Route = createFileRoute("/link-whatsapp")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  head: () => ({ meta: [{ title: "Link WhatsApp · Admin · CENTOP ACADEMY" }] }),
  component: LinkWhatsAppPage,
});

function LinkWhatsAppPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <span className="eyebrow">Admin</span>
        <h1>Link WhatsApp.</h1>
        <WhatsAppLinkPanel />
      </section>
    </AppPageFrame>
  );
}

function WhatsAppLinkPanel() {
  const statusQuery = useWhatsAppSessionStatus();
  const linked = statusQuery.data?.status === LINKED_STATUS;
  const qrQuery = useWhatsAppQr(!linked);

  return (
    <>
      <p>Status: {statusQuery.data?.status ?? "Loading…"}</p>
      {linked && <p>WhatsApp is linked and ready to send/receive messages.</p>}
      {!linked && qrQuery.data?.qrDataUrl && (
        <img
          src={qrQuery.data.qrDataUrl}
          alt="Scan with WhatsApp (Settings → Linked Devices → Link a Device)"
          width={276}
          height={276}
        />
      )}
      {!linked && !qrQuery.data?.qrDataUrl && <p>Waiting for a QR code…</p>}
    </>
  );
}
