import { Button } from "@centop/ui";
import { BellOff, BellRing } from "lucide-react";

import { useMe } from "../../auth/hooks/use-me.js";
import { useUpdateWhatsAppNotifications } from "../hooks/use-whatsapp-notifications.js";

/// Phone numbers are captured at sign-up now, so there's no separate
/// "link WhatsApp" flow for learners/instructors to go through — this just
/// lets them mute/unmute the proactive sends (reminders/offers) that go to
/// the number already on file. Admins manage the dedicated sending number
/// itself at /admin/link-whatsapp, a separate, unrelated page.
export function NotificationPreferencesCard() {
  const { data: user } = useMe();
  const updateNotifications = useUpdateWhatsAppNotifications();

  if (!user?.phone) return null;

  const optedIn = user.whatsappOptedIn;

  return (
    <div className="dashboard-empty whatsapp-link-card">
      {optedIn ? <BellRing size={28} /> : <BellOff size={28} />}
      <h3>WhatsApp notifications.</h3>
      <p>
        {optedIn
          ? `Reminders and course updates go to ${user.phone}.`
          : `Notifications are muted for ${user.phone}.`}
      </p>
      <Button
        className="mt-5"
        variant={optedIn ? "outline" : "default"}
        disabled={updateNotifications.isPending}
        onClick={() => {
          updateNotifications.mutate({ optedIn: !optedIn });
        }}
      >
        {updateNotifications.isPending
          ? "Saving…"
          : optedIn
            ? "Mute notifications"
            : "Unmute notifications"}
      </Button>
      {updateNotifications.isError && (
        <p className="feature-note mt-3">{updateNotifications.error.message}</p>
      )}
    </div>
  );
}
