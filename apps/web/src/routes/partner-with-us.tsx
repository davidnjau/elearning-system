import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../components/app-page-frame.js";
import { PartnershipApplicationForm } from "../features/applications/components/partnership-application-form.js";

export const Route = createFileRoute("/partner-with-us")({
  head: () => ({
    meta: [
      { title: "Partner with us · CENTOP ACADEMY" },
      {
        name: "description",
        content:
          "Apply to teach on CENTOP Academy, or bring your organisation on board as a partner.",
      },
    ],
  }),
  component: PartnerWithUsPage,
});

function PartnerWithUsPage() {
  return (
    <AppPageFrame>
      <section className="academy-feature wrap auth-page">
        <PartnershipApplicationForm />
      </section>
    </AppPageFrame>
  );
}
