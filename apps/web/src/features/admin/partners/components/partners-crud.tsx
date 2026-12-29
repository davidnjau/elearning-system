import type { Partner } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useSetPartnerStatus } from "../hooks/use-admin-partners.js";

import { PartnerFormDialog } from "./partner-form-dialog.js";

function PartnerRow({ partner }: { partner: Partner }) {
  const [editing, setEditing] = useState(false);
  const setStatus = useSetPartnerStatus();

  return (
    <div className="dashboard-goal admin-partner-row">
      <span
        className="admin-partner-swatch"
        style={{ background: partner.brandColor ?? "var(--sage)" }}
        aria-hidden="true"
      />
      <div className="studio-draft-copy">
        <label>
          <Link to="/admin/partners/$id" params={{ id: partner.id }}>
            {partner.name}
          </Link>
        </label>
        <small>
          {partner.signatoryName
            ? `${partner.signatoryName} · ${partner.signatoryTitle ?? ""}`
            : "No signatory set"}
        </small>
      </div>
      <div className="studio-draft-actions">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/admin/partners/$id" params={{ id: partner.id }}>
            View
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setEditing(true);
          }}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={setStatus.isPending}
          onClick={() => {
            setStatus.mutate({ id: partner.id, isActive: !partner.isActive });
          }}
        >
          {partner.isActive ? "Deactivate" : "Reactivate"}
        </Button>
      </div>
      <PartnerFormDialog partner={partner} open={editing} onOpenChange={setEditing} />
    </div>
  );
}

export function PartnersCrud({ partners }: { partners: Partner[] }) {
  const [creating, setCreating] = useState(false);
  const active = partners.filter((partner) => partner.isActive);
  const inactive = partners.filter((partner) => !partner.isActive);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Partner organisations</span>
          <h2>{active.length} active.</h2>
        </div>
        <Button
          onClick={() => {
            setCreating(true);
          }}
        >
          <Plus size={15} /> New partner
        </Button>
      </div>

      {partners.length === 0 ? (
        <p className="feature-note">No partners yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {[...active, ...inactive].map((partner) => (
            <PartnerRow key={partner.id} partner={partner} />
          ))}
        </div>
      )}

      <PartnerFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  );
}
