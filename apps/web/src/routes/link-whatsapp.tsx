import { Button } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppPageFrame } from "../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../features/admin/admin-gate.js";
import {
  LINKED_STATUS,
  useRestartWhatsAppSession,
  useSetWhatsAppLinkNumber,
  useWhatsAppLinkNumber,
  useWhatsAppQr,
  useWhatsAppSessionStatus,
} from "../features/whatsapp/hooks/use-whatsapp-session.js";

// WAHA doesn't report an exact QR expiry — this is a UX estimate (WAHA
// typically rotates the QR around this often) matched to the QR query's own
// refetchInterval, just so the countdown reaches zero right as a fresh QR
// image is due.
const QR_VALIDITY_SECONDS = 15;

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
        <LinkNumberForm />
        <WhatsAppLinkPanel />
      </section>
    </AppPageFrame>
  );
}

function LinkNumberForm() {
  const numberQuery = useWhatsAppLinkNumber();
  const setNumber = useSetWhatsAppLinkNumber();
  const [value, setValue] = useState("");
  const [syncedAt, setSyncedAt] = useState(0);

  // Adjusts local input state when fresh server data arrives (initial load,
  // or after a save normalizes the number) — done during render rather than
  // in an effect, per React's guidance on deriving state from props/queries.
  if (numberQuery.dataUpdatedAt !== syncedAt && numberQuery.data) {
    setSyncedAt(numberQuery.dataUpdatedAt);
    setValue(numberQuery.data.number ?? "");
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setNumber.mutate({ number: value });
      }}
    >
      <label htmlFor="wa-link-number">Dedicated WhatsApp number</label>
      <input
        id="wa-link-number"
        type="tel"
        placeholder="e.g. 0737107001"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
        }}
      />
      <Button type="submit" disabled={setNumber.isPending || !value}>
        {setNumber.isPending ? "Saving…" : "Save number"}
      </Button>
      {setNumber.isError && <p role="alert">{setNumber.error.message}</p>}
      {setNumber.isSuccess && <p>Saved.</p>}
    </form>
  );
}

function WhatsAppLinkPanel() {
  const statusQuery = useWhatsAppSessionStatus();
  const linked = statusQuery.data?.status === LINKED_STATUS;
  const qrQuery = useWhatsAppQr(!linked);
  const restart = useRestartWhatsAppSession();
  const [secondsLeft, setSecondsLeft] = useState(QR_VALIDITY_SECONDS);
  const [syncedAt, setSyncedAt] = useState(0);

  // Same render-time-adjustment pattern as LinkNumberForm — resets the
  // countdown whenever a fresh QR image arrives.
  if (qrQuery.dataUpdatedAt !== syncedAt) {
    setSyncedAt(qrQuery.dataUpdatedAt);
    setSecondsLeft(QR_VALIDITY_SECONDS);
  }

  useEffect(() => {
    if (linked) return;
    const interval = setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [linked]);

  return (
    <>
      <p>Status: {statusQuery.data?.status ?? "Loading…"}</p>
      {linked && <p>WhatsApp is linked and ready to send/receive messages.</p>}
      {!linked && qrQuery.data?.qrDataUrl && (
        <>
          <img
            src={qrQuery.data.qrDataUrl}
            alt="Scan with WhatsApp (Settings → Linked Devices → Link a Device)"
            width={276}
            height={276}
          />
          <p>Refreshes in {secondsLeft}s</p>
        </>
      )}
      {!linked && !qrQuery.data?.qrDataUrl && <p>Waiting for a QR code…</p>}
      <Button
        variant="secondary"
        onClick={() => {
          restart.mutate();
        }}
        disabled={restart.isPending}
      >
        {restart.isPending ? "Restarting…" : "Restart session"}
      </Button>
    </>
  );
}
