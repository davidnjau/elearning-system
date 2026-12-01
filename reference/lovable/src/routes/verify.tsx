import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
export const Route = createFileRoute("/verify")({
  head: () =>
    featureHead(
      "Public certificate verification",
      "Look up an illustrative CENTOP ACADEMY sample certificate by its ID.",
    ),
  component: Verify,
});
function Verify() {
  const [id, setId] = useState("");
  const navigate = useNavigate();
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Verify a sample certificate."
          copy="This public lookup checks illustrative sample records, not real qualifications."
        />
        <form
          className="verify-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (id.trim()) navigate({ to: "/verify/$id", params: { id: id.trim() } });
          }}
        >
          <Input
            aria-label="Certificate ID"
            placeholder="Enter certificate ID"
            required
            value={id}
            onChange={(event) => setId(event.target.value)}
          />
          <Button type="submit">
            <Search size={16} /> Verify
          </Button>
        </form>
        <Button variant="outline" asChild>
          <Link to="/verify/$id" params={{ id: "SAMPLE-amina-community-composting" }}>
            View sample certificate
          </Link>
        </Button>
      </section>
    </PageFrame>
  );
}
