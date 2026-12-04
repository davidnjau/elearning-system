import type { InvitePreview } from "@centop/contracts";
import { Button } from "@centop/ui";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PartyPopper } from "lucide-react";
import { useState } from "react";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { useAcceptInvite } from "../../../features/admin/accept-invite/use-accept-invite.js";
import { fetchInvitePreview } from "../../../lib/api-client.js";

const FREQUENCY_LABEL: Record<string, string> = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
};

export const Route = createFileRoute("/instructor/accept/$token")({
  loader: async ({ params }): Promise<{ preview: InvitePreview | null; error?: string }> => {
    try {
      const preview = await fetchInvitePreview({ data: params.token });
      return { preview };
    } catch (error) {
      return {
        preview: null,
        error: error instanceof Error ? error.message : "Something went wrong",
      };
    }
  },
  head: () => ({ meta: [{ title: "Accept your invite · CENTOP ACADEMY" }] }),
  component: AcceptInvitePage,
});

function AcceptInvitePage() {
  const { token } = Route.useParams();
  const { preview, error } = Route.useLoaderData();
  const navigate = useNavigate();
  const acceptInvite = useAcceptInvite();
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);

  if (!preview) {
    return (
      <AppPageFrame>
        <section className="academy-feature wrap auth-page">
          <div className="auth-card">
            <h1>This invite isn&apos;t available.</h1>
            <p>{error ?? "This invite could not be found."}</p>
          </div>
        </section>
      </AppPageFrame>
    );
  }

  const needsPassword = !preview.existingAccountEmail;

  function handleAccept() {
    acceptInvite.mutate(
      { token, password: needsPassword ? password : undefined },
      {
        onSuccess: () => {
          setAccepted(true);
          void navigate({ to: "/teach" });
        },
      },
    );
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <div className="auth-card">
          <span className="auth-card-icon">
            <PartyPopper size={19} />
          </span>
          <h1>Welcome, {preview.name}.</h1>
          <p>
            {preview.invitedByName} invited you to teach on CENTOP Academy
            {preview.partnerName ? ` with ${preview.partnerName}` : ""}.
          </p>

          <div className="admin-panel admin-invite-terms">
            <span className="eyebrow">Your terms</span>
            <p>
              Commission {(preview.commissionBps / 100).toFixed(1)}%, paid{" "}
              {FREQUENCY_LABEL[preview.frequency]}.
            </p>
            {preview.message && <p className="feature-note">&ldquo;{preview.message}&rdquo;</p>}
          </div>

          {preview.existingAccountEmail ? (
            <p className="feature-note">
              We found your existing account ({preview.existingAccountEmail}) — accepting will add
              instructor access to it.
            </p>
          ) : (
            <label className="builder-field">
              Set a password
              <input
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                placeholder="At least 8 characters"
              />
            </label>
          )}

          {acceptInvite.isError && (
            <div className="auth-card-error" role="alert">
              {acceptInvite.error.message}
            </div>
          )}

          <Button
            disabled={(needsPassword && password.length < 8) || acceptInvite.isPending || accepted}
            onClick={handleAccept}
          >
            {acceptInvite.isPending ? "Accepting…" : "Accept invite"}
          </Button>
        </div>
      </section>
    </AppPageFrame>
  );
}
