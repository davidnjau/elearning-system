import { Button, Input, Label } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";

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
        <div className="admin-panel">
          <LinkNumberForm />
        </div>
        <div className="admin-panel">
          <WhatsAppLinkPanel />
        </div>
      </section>
    </AppPageFrame>
  );
}

function LinkNumberForm() {
  const numberQuery = useWhatsAppLinkNumber();
  const setNumber = useSetWhatsAppLinkNumber();
  const [value, setValue] = useState("");
  const [syncedAt, setSyncedAt] = useState(0);
  const numberId = useId();

  // Adjusts local input state when fresh server data arrives (initial load,
  // or after a save normalizes the number) — done during render rather than
  // in an effect, per React's guidance on deriving state from props/queries.
  if (numberQuery.dataUpdatedAt !== syncedAt && numberQuery.data) {
    setSyncedAt(numberQuery.dataUpdatedAt);
    setValue(numberQuery.data.number ?? "");
  }

  return (
    <>
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Step 1</span>
          <h2>Dedicated WhatsApp number.</h2>
          <p>Learners message this number to link their account.</p>
          {numberQuery.data?.number && numberQuery.data.updatedAt && (
            <p className="feature-note">
              Currently {numberQuery.data.number} — added{" "}
              {new Date(numberQuery.data.updatedAt).toLocaleString()}. Enter a different number
              below and save to switch it — the QR will refresh automatically.
            </p>
          )}
        </div>
      </div>
      <form
        className="builder-field"
        onSubmit={(event) => {
          event.preventDefault();
          setNumber.mutate({ number: value });
        }}
      >
        <Label htmlFor={numberId}>Phone number</Label>
        <Input
          id={numberId}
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
        {setNumber.isError && (
          <div className="auth-card-error" role="alert">
            {setNumber.error.message}
          </div>
        )}
        {setNumber.isSuccess && <p className="feature-note">Saved — scan the QR below.</p>}
      </form>
    </>
  );
}

function WhatsAppLinkPanel() {
  const numberQuery = useWhatsAppLinkNumber();
  const hasNumber = Boolean(numberQuery.data?.number);
  const statusQuery = useWhatsAppSessionStatus();
  const linked = statusQuery.data?.status === LINKED_STATUS;
  const qrQuery = useWhatsAppQr(hasNumber && !linked);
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
    if (!hasNumber || linked) return;
    const interval = setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [hasNumber, linked]);

  return (
    <>
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Step 2</span>
          <h2>Scan to link.</h2>
        </div>
      </div>
      <p>Status: {statusQuery.data?.status ?? "Loading…"}</p>
      {!hasNumber && <p className="feature-note">Add a WhatsApp number above to get a QR code.</p>}
      {hasNumber && linked && <p>WhatsApp is linked and ready to send/receive messages.</p>}
      {hasNumber && !linked && qrQuery.data?.qrDataUrl && (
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
      {hasNumber && !linked && !qrQuery.data?.qrDataUrl && <p>Waiting for a QR code…</p>}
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
