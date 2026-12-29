import { createFileRoute, notFound } from "@tanstack/react-router";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../../features/admin/admin-gate.js";
import { PartnerInstructorRoster } from "../../../features/admin/partners/components/partner-instructor-roster.js";
import {
  adminPartnerQueryOptions,
  useAdminPartner,
} from "../../../features/admin/partners/hooks/use-admin-partners.js";

export const Route = createFileRoute("/admin/partners/$id")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: async ({ context, params }) => {
    if (!context.user?.roles.includes("ADMIN")) return undefined;
    const partner = await context.queryClient.query(adminPartnerQueryOptions(params.id));
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!partner) throw notFound();
    return partner;
  },
  head: () => ({ meta: [{ title: "Partner · Admin · CENTOP ACADEMY" }] }),
  component: AdminPartnerDetailPage,
});

function AdminPartnerDetailPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminPartnerDetailContent />;
}

function AdminPartnerDetailContent() {
  const { id } = Route.useParams();
  const { data: partner } = useAdminPartner(id);

  if (!partner) return null;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>{partner.name}.</h1>
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-detail-header">
            <span
              className="admin-partner-swatch"
              style={{ background: partner.brandColor ?? "var(--sage)" }}
              aria-hidden="true"
            />
            <div>
              <h2>{partner.name}</h2>
              <p className="feature-note">
                {partner.signatoryName
                  ? `${partner.signatoryName}${partner.signatoryTitle ? ` · ${partner.signatoryTitle}` : ""}`
                  : "No signatory set"}
              </p>
            </div>
          </div>
          <dl className="partner-detail-meta">
            <div>
              <dt>Status</dt>
              <dd>{partner.isActive ? "Active" : "Deactivated"}</dd>
            </div>
            <div>
              <dt>Partner since</dt>
              <dd>{new Date(partner.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        </div>

        <PartnerInstructorRoster partner={partner} />
      </section>
    </AppPageFrame>
  );
}
