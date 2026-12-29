import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { CourseList } from "../../../features/admin/courses/components/course-list.js";
import {
  adminCoursesQueryOptions,
  useAdminCourses,
} from "../../../features/admin/courses/hooks/use-admin-courses.js";

export const Route = createFileRoute("/admin/courses/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminCoursesQueryOptions());
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Courses · Admin · CENTOP ACADEMY" }] }),
  component: AdminCoursesPage,
});

function AdminCoursesPage() {
  const [search, setSearch] = useState("");
  const { data: courses } = useAdminCourses();

  const filtered = (courses ?? []).filter((course) =>
    course.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Courses.</h1>
          <p>Every course across every instructor.</p>
        </div>
      </div>

      <div className="admin-panel">
        <label className="builder-field admin-search-field">
          Search by title
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            placeholder="Search courses…"
          />
        </label>
        <CourseList courses={filtered} />
      </div>
    </>
  );
}
