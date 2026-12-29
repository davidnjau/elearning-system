import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  GraduationCap,
  MessageCircle,
  QrCode,
  Settings,
  Users,
  Wallet,
} from "lucide-react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../features/admin/admin-gate.js";
import { AdminDashboardOverview } from "../../features/admin/dashboard/components/dashboard-overview.js";
import {
  adminDashboardQueryOptions,
  useAdminDashboard,
} from "../../features/admin/dashboard/hooks/use-admin-dashboard.js";

const SECTIONS = [
  {
    to: "/admin/instructors" as const,
    icon: GraduationCap,
    title: "Instructors",
    copy: "Onboard, review commission terms, suspend or offboard.",
  },
  {
    to: "/admin/learners" as const,
    icon: Users,
    title: "Learners",
    copy: "Every learner account — view enrollments, suspend or reactivate.",
  },
  {
    to: "/admin/courses" as const,
    icon: BookOpen,
    title: "Courses",
    copy: "Every course across every instructor — publish, archive, feature.",
  },
  {
    to: "/admin/partners" as const,
    icon: Building2,
    title: "Partners",
    copy: "Co-branded organizations and their certificate details.",
  },
  {
    to: "/admin/whatsapp" as const,
    icon: MessageCircle,
    title: "WhatsApp broadcasts",
    copy: "Compose and send course offers to opted-in learners.",
  },
  {
    to: "/link-whatsapp" as const,
    icon: QrCode,
    title: "Link WhatsApp",
    copy: "Set the dedicated number and scan the QR to connect it.",
  },
  {
    to: "/admin/finances" as const,
    icon: Wallet,
    title: "Finances",
    copy: "Estimated income, disbursements, top course and top learner.",
  },
  {
    to: "/admin/settings" as const,
    icon: Settings,
    title: "Platform settings",
    copy: "The platform's name and logo, shown in the header and footer.",
  },
];

export const Route = createFileRoute("/admin/")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminDashboardQueryOptions);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Admin · CENTOP ACADEMY" }] }),
  component: AdminHubPage,
});

function AdminHubPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>CENTOP Academy admin.</h1>
            <p>Oversight and management for everything running on the platform.</p>
          </div>
        </div>

        <AdminDashboardSection />

        <div className="admin-panel">
          <div className="dashboard-goal-list">
            {SECTIONS.map(({ to, icon: Icon, title, copy }) => (
              <Link to={to} key={to} className="dashboard-goal admin-hub-row">
                <Icon size={20} />
                <div className="studio-draft-copy">
                  <label>{title}</label>
                  <small>{copy}</small>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </AppPageFrame>
  );
}

function AdminDashboardSection() {
  const { data: dashboard } = useAdminDashboard();
  if (!dashboard) return <p className="feature-note">Loading dashboard…</p>;
  return <AdminDashboardOverview dashboard={dashboard} />;
}
