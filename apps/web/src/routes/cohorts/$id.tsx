import type { CohortSummary } from "@centop/contracts";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { CohortChat } from "../../features/cohorts/components/cohort-chat.js";
import { CohortMembersPanel } from "../../features/cohorts/components/cohort-members-panel.js";
import { CohortSettingsPanel } from "../../features/cohorts/components/cohort-settings-panel.js";
import { cohortQueryOptions, useCohort } from "../../features/cohorts/hooks/use-cohorts.js";

export const Route = createFileRoute("/cohorts/$id")({
  loader: ({ context, params }) => context.queryClient.query(cohortQueryOptions(params.id)),
  head: () => ({ meta: [{ title: "Cohort · CENTOP ACADEMY" }] }),
  component: CohortDetailPage,
});

type CohortTab = "conversation" | "members" | "settings";

function expiryLabel(cohort: CohortSummary): string {
  if (cohort.isExpired) return "Expired";
  const days = Math.ceil((new Date(cohort.expiresAt).getTime() - Date.now()) / 86_400_000);
  const dated = new Date(cohort.expiresAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return days <= 1 ? `Expires today (${dated})` : `Expires in ${String(days)} days (${dated})`;
}

function CohortDetailPage() {
  const { id } = Route.useParams();
  const { user } = Route.useRouteContext();
  const { data: cohort } = useCohort(id);
  const [tab, setTab] = useState<CohortTab>("conversation");

  if (!cohort) return null;

  const isPlatformAdmin = Boolean(user?.roles.includes("ADMIN"));
  const canEditSettings = cohort.isOwner || isPlatformAdmin;
  const canManageMembers = canEditSettings || cohort.myRole === "ADMIN";
  const canPost = cohort.postingPolicy === "EVERYONE" || canManageMembers;

  const tabs: { value: CohortTab; label: string }[] = [
    { value: "conversation", label: "Conversation" },
    { value: "members", label: "Members" },
    ...(canEditSettings ? [{ value: "settings" as const, label: "Settings" }] : []),
  ];

  return (
    <>
      <Link to="/cohorts" className="admin-back-link">
        <ArrowLeft size={14} /> All cohorts
      </Link>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Cohort</span>
          <div className="cohort-detail-heading">
            <h1>{cohort.name}</h1>
            <span
              className={`approval-status admin-status-${cohort.isExpired ? "suspended" : "active"}`}
            >
              {cohort.isExpired ? "Expired" : "Active"}
            </span>
          </div>
          <p>
            {cohort.description && `${cohort.description} · `}
            {cohort.memberCount} member{cohort.memberCount === 1 ? "" : "s"} · {expiryLabel(cohort)}
          </p>
        </div>
      </div>

      <div className="approval-filter-tabs" role="tablist" aria-label="Cohort sections">
        {tabs.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={tab === option.value}
            className={tab === option.value ? "is-active" : undefined}
            onClick={() => {
              setTab(option.value);
            }}
          >
            {option.label}
          </button>
        ))}
      </div>

      {tab === "conversation" && (
        <CohortChat
          key={id}
          cohortId={id}
          canPost={canPost}
          isExpired={cohort.isExpired}
          currentUserId={user?.id}
        />
      )}
      {tab === "members" && (
        <CohortMembersPanel cohortId={id} ownerId={cohort.ownerId} canManage={canManageMembers} />
      )}
      {tab === "settings" && canEditSettings && <CohortSettingsPanel cohort={cohort} />}
    </>
  );
}
