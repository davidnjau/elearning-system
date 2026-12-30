import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../components/app-page-frame.js";
import { requireSignedIn } from "../features/admin/admin-gate.js";
import { useMe } from "../features/auth/hooks/use-me.js";
import { ProfileDetailsForm } from "../features/profile/components/profile-details-form.js";
import { RoleSummarySection } from "../features/profile/components/role-summary-section.js";
import {
  accountSummaryQueryOptions,
  useAccountSummary,
} from "../features/profile/hooks/use-account-summary.js";
import { NotificationPreferencesCard } from "../features/whatsapp/components/notification-preferences-card.js";

export const Route = createFileRoute("/profile")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: ({ context }) => context.queryClient.query(accountSummaryQueryOptions),
  head: () => ({ meta: [{ title: "My Profile · CENTOP ACADEMY" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: user } = useMe();
  const { data: summary } = useAccountSummary();

  if (!user) return null;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">My Profile</span>
            <h1>{user.name}.</h1>
          </div>
        </div>

        <ProfileDetailsForm user={user} />
        <RoleSummarySection user={user} learnerSummary={summary} />
        <NotificationPreferencesCard />
      </section>
    </AppPageFrame>
  );
}
