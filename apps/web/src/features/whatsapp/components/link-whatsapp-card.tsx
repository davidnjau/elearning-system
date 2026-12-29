import { Button } from "@centop/ui";
import { MessageCircle } from "lucide-react";

import { useCreateWhatsAppLinkToken } from "../hooks/use-whatsapp-link.js";

/// Opens a wa.me deep link pre-filled with a short-lived code — the learner
/// sends that code as a WhatsApp message, which is what actually links
/// their phone number (see apps/api's AccountLinkService). This button
/// only proves "I'm signed in on the web"; the phone proves the rest.
export function LinkWhatsAppCard() {
  const createLinkToken = useCreateWhatsAppLinkToken();

  return (
    <div className="dashboard-empty whatsapp-link-card">
      <MessageCircle size={28} />
      <h3>Learn from WhatsApp.</h3>
      <p>
        Get reminders, check your progress and browse courses right from WhatsApp. Link your number
        once to get started.
      </p>
      {createLinkToken.data ? (
        <Button asChild className="mt-5">
          <a href={createLinkToken.data.waMeUrl} target="_blank" rel="noreferrer">
            Open WhatsApp to finish linking
          </a>
        </Button>
      ) : (
        <Button
          className="mt-5"
          disabled={createLinkToken.isPending}
          onClick={() => {
            createLinkToken.mutate();
          }}
        >
          {createLinkToken.isPending ? "Preparing…" : "Link WhatsApp"}
        </Button>
      )}
      {createLinkToken.isError && (
        <p className="feature-note mt-3">{createLinkToken.error.message}</p>
      )}
    </div>
  );
}
