import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EnrolInstructorSheet } from "../../../features/admin/instructors/components/enrol-instructor-sheet.js";
import { InstructorList } from "../../../features/admin/instructors/components/instructor-list.js";
import {
  adminInstructorsQueryOptions,
  useAdminInstructors,
} from "../../../features/admin/instructors/hooks/use-admin-instructors.js";
import {
  partnersQueryOptions,
  useAdminPartners,
} from "../../../features/admin/partners/hooks/use-admin-partners.js";

export const Route = createFileRoute("/admin/instructors/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return Promise.all([
        context.queryClient.query(adminInstructorsQueryOptions()),
        context.queryClient.query(partnersQueryOptions({ isActive: true })),
      ]);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Instructors · Admin · CENTOP ACADEMY" }] }),
  component: AdminInstructorsPage,
});

function AdminInstructorsPage() {
  const [search, setSearch] = useState("");
  const { data: instructors } = useAdminInstructors();
  const { data: partners } = useAdminPartners({ isActive: true });

  const filtered = (instructors ?? []).filter((instructor) =>
    instructor.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Instructors.</h1>
          <p>Onboard, review commission terms and manage who teaches on CENTOP Academy.</p>
        </div>
        <EnrolInstructorSheet partners={partners ?? []} />
      </div>

      <div className="admin-panel">
        <label className="builder-field admin-search-field">
          Search by name
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            placeholder="Search instructors…"
          />
        </label>
        <InstructorList instructors={filtered} />
      </div>
    </>
  );
}
