import { Link } from "@tanstack/react-router";
import { Award, BookOpen, MessageCircle, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SampleBadge } from "@/components/academy-ui";

export function FeatureNav() {
  return (
    <nav className="feature-nav wrap" aria-label="Academy learning pages">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/dashboard">
          <BookOpen size={15} /> My learning
        </Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/certificates">
          <Award size={15} /> Certificates
        </Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/verify">Verify certificate</Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/community">
          <MessageCircle size={15} /> Community
        </Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/instructors">
          <UsersRound size={15} /> Instructors
        </Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/teach">Instructor studio</Link>
      </Button>
      <Button variant="ghost" size="sm" asChild>
        <Link to="/admin">Admin</Link>
      </Button>
    </nav>
  );
}
export function FeatureHeading({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="feature-heading">
      <SampleBadge />
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
  );
}
export function featureHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · CENTOP ACADEMY` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · CENTOP ACADEMY` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
