import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageFrame, SampleBadge } from "@/components/academy-ui";
import { FeatureNav, featureHead } from "@/components/feature-ui";
import { useSampleLearner } from "@/components/sample-learner";
import { instructors } from "@/lib/academy-data";
import { sampleDiscussions } from "@/lib/academy-features";
import { sampleLearners } from "@/lib/learner-data";
import { adminOverview } from "@/lib/admin-data";

export const Route = createFileRoute("/admin")({
  head: () =>
    featureHead(
      "Admin dashboard",
      "Sample admin overview of courses, learners, enrolments, revenue in KSh, certificates and community at CENTOP ACADEMY.",
    ),
  component: AdminDashboard,
});

const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

function AdminDashboard() {
  const [admin, setAdmin] = useState(false);
  const { learner } = useSampleLearner();
  // Include the signed-in learner's live (unsaved) progress so admin sees current visit changes.
  const learners = sampleLearners.map((l) => (learner?.id === l.id ? learner : l));
  const o = adminOverview(learners);

  if (!admin)
    return (
      <PageFrame>
        <FeatureNav />
        <section className="sample-login-page wrap">
          <span className="learner-avatar">
            <ShieldCheck size={24} />
          </span>
          <SampleBadge />
          <h1>Admin dashboard.</h1>
          <p>Sign in as the sample admin to see everything on the platform.</p>
          <div className="sample-login-choices">
            <Button
              variant="outline"
              className="sample-login-choice"
              onClick={() => setAdmin(true)}
            >
              <span className="learner-avatar">AD</span>
              <span>
                <strong>Continue as Sample Admin</strong>
                <small>Full platform view</small>
              </span>
              <ArrowRight size={17} />
            </Button>
          </div>
          <p className="sample-login-note">Sample profile only · Nothing is saved</p>
        </section>
      </PageFrame>
    );

  const stats = [
    ["Learners", o.learners],
    ["Courses", o.byCourse.length],
    ["Enrolments", o.enrollments],
    ["Revenue", ksh(o.revenue)],
    ["Certificates", o.certificates.length],
    ["Avg. progress", `${o.averageProgress}%`],
  ];
  return (
    <PageFrame>
      <FeatureNav />
      <section className="learner-dashboard wrap admin-dashboard">
        <div className="dashboard-title-row">
          <div>
            <SampleBadge />
            <h1>Admin dashboard</h1>
            <p>Everything across CENTOP ACADEMY, using sample data.</p>
          </div>
          <Button variant="outline" onClick={() => setAdmin(false)}>
            <LogOut size={16} /> Sign out
          </Button>
        </div>
        <div className="dashboard-stats">
          {stats.map(([k, v]) => (
            <div className="dashboard-stat" key={k}>
              <strong>{v}</strong>
              <span>{k}</span>
            </div>
          ))}
        </div>

        <h2 className="dashboard-section-title">Courses</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Instructor</th>
                <th>Price</th>
                <th>Enrolled</th>
                <th>Completed</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {o.byCourse.map((r) => (
                <tr key={r.course.slug}>
                  <td>
                    <Link to="/courses/$slug" params={{ slug: r.course.slug }}>
                      {r.course.title}
                    </Link>
                  </td>
                  <td>{r.course.category}</td>
                  <td>{r.course.instructor}</td>
                  <td>{r.course.price ? ksh(r.course.price) : "Free"}</td>
                  <td>{r.enrolled}</td>
                  <td>{r.completed}</td>
                  <td>{ksh(r.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="dashboard-section-title">Learners and progress</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Learner</th>
                <th>Course</th>
                <th>Lessons</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {o.rows.map((r) => (
                <tr key={r.learner.id + r.progress!.course.slug}>
                  <td>{r.learner.name}</td>
                  <td>{r.progress!.course.title}</td>
                  <td>
                    {r.progress!.completed}/{r.progress!.total}
                  </td>
                  <td>{r.progress!.percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="dashboard-section-title">Certificates issued</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Learner</th>
                <th>Course</th>
              </tr>
            </thead>
            <tbody>
              {o.certificates.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to="/verify/$id" params={{ id: c.id }}>
                      {c.id}
                    </Link>
                  </td>
                  <td>{c.learnerName}</td>
                  <td>{c.courseTitle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="dashboard-section-title">Instructors</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {instructors.map((i) => (
                <tr key={i.name}>
                  <td>{i.name}</td>
                  <td>{i.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="dashboard-section-title">Community discussions</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Topic</th>
                <th>Replies</th>
              </tr>
            </thead>
            <tbody>
              {sampleDiscussions.map((d) => (
                <tr key={d.id}>
                  <td>{d.title}</td>
                  <td>{d.author}</td>
                  <td>{d.category}</td>
                  <td>{d.replies.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PageFrame>
  );
}
