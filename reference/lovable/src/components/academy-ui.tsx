import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Leaf,
  LockKeyhole,
  Menu,
  Play,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { courses, type Course } from "@/lib/academy-data";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";

export function SiteHeader() {
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { learner, signOut } = useSampleLearner();
  const navigate = useNavigate();
  function selectSample() {
    setAuthOpen(false);
    navigate({ to: "/dashboard" });
  }
  function leaveSample() {
    signOut();
    navigate({ to: "/dashboard", replace: true });
  }

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand-mark" aria-label="CENTOP ACADEMY home">
            <span className="brand-icon">
              <Sprout size={21} strokeWidth={2.1} />
            </span>
            <span className="brand-name">
              CENTOP<span>ACADEMY</span>
            </span>
          </Link>
          <nav
            className={`desktop-nav ${mobileOpen ? "mobile-nav-open" : ""}`}
            aria-label="Main navigation"
          >
            <Link to="/courses" onClick={() => setMobileOpen(false)}>
              Explore courses
            </Link>
            <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
              My learning
            </Link>
            <Link to="/community" onClick={() => setMobileOpen(false)}>
              Community
            </Link>
            <Link to="/instructors" onClick={() => setMobileOpen(false)}>
              Instructors
            </Link>
            <div className="mobile-nav-action">
              <Button
                onClick={() => {
                  setMobileOpen(false);
                  if (learner) leaveSample();
                  else setAuthOpen(true);
                }}
              >
                {learner ? "Sign out" : "Sign in"} <ArrowRight size={15} />
              </Button>
            </div>
          </nav>
          <div className="header-actions">
            <Button
              variant="ghost"
              className="signin-button"
              onClick={() => (learner ? leaveSample() : setAuthOpen(true))}
            >
              {learner ? "Sign out" : "Sign in"}
            </Button>
            <Button className="header-cta" asChild>
              <Link to="/courses">
                Find your course <ArrowRight size={15} />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu-button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </Button>
          </div>
        </div>
      </header>
      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent className="auth-dialog sm:max-w-[420px]">
          <DialogHeader>
            <div className="auth-dialog-icon">
              <Sprout size={23} />
            </div>
            <DialogTitle>Welcome to CENTOP ACADEMY</DialogTitle>
            <DialogDescription>
              Choose a sample learner. No password, real account, or saved data.
            </DialogDescription>
          </DialogHeader>
          <SampleLoginChoices onSelect={selectSample} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top wrap">
        <div className="footer-brand-block">
          <Link to="/" className="brand-mark">
            <span className="brand-icon">
              <Sprout size={21} />
            </span>
            <span className="brand-name">
              CENTOP<span>ACADEMY</span>
            </span>
          </Link>
          <p>Practical learning for people moving their communities forward.</p>
          <span className="sample-note">Illustrative academy preview</span>
        </div>
        <div className="footer-links">
          <strong>Learn</strong>
          <Link to="/courses">Explore courses</Link>
          <Link to="/instructors">Meet the experts</Link>
          <Link to="/community">Community</Link>
          <Link to="/certificates">Certificates</Link>
          <Link to="/verify">Public verification</Link>
          <Link to="/teach">Instructor studio</Link>
          <Link to="/admin">Admin dashboard</Link>
        </div>
        <div className="footer-links">
          <strong>Academy</strong>
          <a href="/#our-story">Our approach</a>
          <a href="mailto:hello@centop.example">Get in touch</a>
          <a href="mailto:partners@centop.example">Partner with us</a>
        </div>
        <div className="footer-newsletter">
          <strong>A little learning in your inbox.</strong>
          <p>Thoughtful notes for your next idea. (Sample form)</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              toast("Sample preview only", { description: "Newsletter signup is not connected." });
            }}
          >
            <Input
              type="email"
              aria-label="Email for newsletter"
              placeholder="Your email address"
              required
            />
            <Button type="submit" size="icon" aria-label="Submit newsletter form">
              <ArrowRight size={17} />
            </Button>
          </form>
        </div>
      </div>
      <div className="footer-bottom wrap">
        <span>© 2026 CENTOP ACADEMY · Sample preview</span>
        <span>
          Made for curious minds across Africa <span aria-hidden="true">✳</span>
        </span>
      </div>
    </footer>
  );
}

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  copy,
  href,
  linkText,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {href && (
        <Link to={href as "/courses"} className="text-link">
          {linkText ?? "Explore all courses"}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}

export function CourseCard({ course, featured = false }: { course: Course; featured?: boolean }) {
  return (
    <Card className={`course-card ${featured ? "course-card-featured" : ""}`}>
      <Link
        to="/courses/$slug"
        params={{ slug: course.slug }}
        className="course-card-link"
        aria-label={`Learn more about ${course.title}`}
      >
        <div className="course-photo-wrap">
          <img
            src={course.image}
            alt=""
            className="course-photo"
            loading="lazy"
            width={1024}
            height={768}
          />
          <span
            className={`category-chip ${course.category === "Agriculture" ? "chip-agriculture" : course.category === "Sustainability" ? "chip-sustainability" : "chip-business"}`}
          >
            {course.category}
          </span>
          <span className="course-price">
            {course.price === 0 ? "Free" : `KSh ${course.price.toLocaleString("en-KE")}`}
          </span>
        </div>
        <CardContent className="course-card-content">
          <div className="course-tag-row">
            <span>{course.format}</span>
            <i /> <span>{course.language}</span>
          </div>
          <h3>{course.title}</h3>
          <p className="course-tagline">{course.tagline}</p>
          <div className="course-meta">
            <span>
              <BookOpen size={14} /> {course.modules} modules
            </span>
            <span>
              <Play size={13} /> {course.duration}
            </span>
          </div>
          <div className="course-card-bottom">
            <span className="assessment-note">{course.assessment}</span>
            <span className="course-arrow">
              <ArrowRight size={17} />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}

export function SampleBadge() {
  return (
    <Badge variant="secondary" className="sample-badge">
      <Sparkles size={12} /> Sample content
    </Badge>
  );
}

export function DemoEnrollButton({ course }: { course: Course }) {
  const { learner } = useSampleLearner();
  const enrolled = learner?.enrollments.some((item) => item.slug === course.slug);
  return (
    <Button size="lg" className="enroll-button w-full" asChild>
      {enrolled ? (
        <Link to="/learn/$slug" params={{ slug: course.slug }}>
          Continue learning <ArrowRight size={17} />
        </Link>
      ) : (
        <Link to="/checkout/$slug" params={{ slug: course.slug }}>
          Enroll in sample course <ArrowRight size={17} />
        </Link>
      )}
    </Button>
  );
}

export function LessonAccordion({ course }: { course: Course }) {
  return (
    <Accordion type="single" collapsible className="curriculum-list">
      {course.curriculum.map((module, index) => (
        <AccordionItem key={module.title} value={`module-${index}`} className="curriculum-module">
          <AccordionTrigger className="module-trigger">
            <span>
              <span className="module-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="module-title-group">
                <strong>{module.title}</strong>
                <small>
                  {module.lessons.length} lessons · {module.lessons.length * 14} min
                </small>
              </span>
            </span>
            <ChevronDown size={17} />
          </AccordionTrigger>
          <AccordionContent className="module-lessons">
            {module.lessons.map((lesson, lessonIndex) => (
              <div className="lesson-row" key={lesson.title}>
                <span className="lesson-play">
                  <Play size={12} fill="currentColor" />
                </span>
                <span>{lesson.title}</span>
                <span className="lesson-time">{lesson.time}</span>
                {index === 0 && lessonIndex === 0 ? (
                  <Play size={14} className="lesson-preview-icon" />
                ) : (
                  <LockKeyhole size={13} className="lesson-lock" />
                )}
              </div>
            ))}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function SkillList({ skills }: { skills: string[] }) {
  return (
    <ul className="skill-list">
      {skills.map((skill) => (
        <li key={skill}>
          <span className="skill-check">
            <Check size={14} />
          </span>
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function CoursesCount() {
  return courses.length;
}

export function FooterLeaf() {
  return <Leaf size={17} aria-hidden="true" />;
}

export function ContactForm({ kind }: { kind: string }) {
  const [submitted, setSubmitted] = useState(false);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    toast("Sample preview only", {
      description: `${kind} form is not connected and your message wasn't sent.`,
    });
  }
  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label htmlFor="contact-name">Your name</label>
      <Input id="contact-name" required placeholder="Name" />
      <label htmlFor="contact-email">Email address</label>
      <Input id="contact-email" type="email" required placeholder="you@example.com" />
      <label htmlFor="contact-message">A little about your idea</label>
      <textarea
        id="contact-message"
        required
        rows={4}
        placeholder="Tell us what you have in mind"
      />
      <Button type="submit">
        {submitted ? "Message noted" : "Send a sample message"}
        <ArrowRight size={16} />
      </Button>
    </form>
  );
}
