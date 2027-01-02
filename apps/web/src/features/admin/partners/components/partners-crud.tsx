import type { Partner } from "@centop/contracts";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useSetPartnerStatus } from "../hooks/use-admin-partners.js";

import { PartnerFormDialog } from "./partner-form-dialog.js";

function PartnerDetailsDialog({
  partner,
  onOpenChange,
}: {
  partner: Partner | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(partner)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{partner?.name}</DialogTitle>
        </DialogHeader>
        {partner && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Signatory</dt>
              <dd>
                {partner.signatoryName
                  ? `${partner.signatoryName}${partner.signatoryTitle ? ` · ${partner.signatoryTitle}` : ""}`
                  : "Not set"}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{partner.isActive ? "Active" : "Deactivated"}</dd>
            </div>
            <div>
              <dt>Partner since</dt>
              <dd>{new Date(partner.createdAt).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt>WhatsApp contact</dt>
              <dd>{partner.contactPhone ?? "Not set"}</dd>
            </div>
          </dl>
        )}
        <DialogFooter>
          {partner && (
            <Button variant="outline" asChild>
              <Link to="/admin/partners/$id" params={{ id: partner.id }}>
                Full profile & instructor roster
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PartnerRow({
  partner,
  index,
  onView,
}: {
  partner: Partner;
  index: number;
  onView: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const setStatus = useSetPartnerStatus();

  return (
    <div className="dashboard-goal admin-partner-row">
      <span className="dashboard-goal-index">{index + 1}.</span>
      <span
        className="admin-partner-swatch"
        style={{ background: partner.brandColor ?? "var(--sage)" }}
        aria-hidden="true"
      />
      <div className="studio-draft-copy">
        <label>{partner.name}</label>
        <small>
          {partner.signatoryName
            ? `${partner.signatoryName} · ${partner.signatoryTitle ?? ""}`
            : "No signatory set"}
        </small>
      </div>
      <div className="studio-draft-actions">
        <Button variant="ghost" size="sm" onClick={onView}>
          View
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
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = partners.find((partner) => partner.id === viewingId);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Partner organisations</span>
          <h2>{partners.length} shown.</h2>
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
        <p className="feature-note">No partners match this filter yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {partners.map((partner, index) => (
            <PartnerRow
              key={partner.id}
              partner={partner}
              index={index}
              onView={() => {
                setViewingId(partner.id);
              }}
            />
          ))}
        </div>
      )}

      <PartnerFormDialog open={creating} onOpenChange={setCreating} />
      <PartnerDetailsDialog
        partner={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
