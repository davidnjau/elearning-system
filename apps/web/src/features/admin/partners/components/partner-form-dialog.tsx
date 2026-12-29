import type { Partner, PartnerInput } from "@centop/contracts";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@centop/ui";
import { useState } from "react";

import { useCreatePartner, useUpdatePartner } from "../hooks/use-admin-partners.js";

function emptyToNull(value: string | null | undefined): string | null {
  return value && value.trim().length > 0 ? value : null;
}

function toFormValues(partner?: Partner): PartnerInput {
  return {
    name: partner?.name ?? "",
    logoUrl: partner?.logoUrl ?? "",
    brandColor: partner?.brandColor ?? "",
    signatoryName: partner?.signatoryName ?? "",
    signatoryTitle: partner?.signatoryTitle ?? "",
    sealUrl: partner?.sealUrl ?? "",
    contactPhone: partner?.contactPhone ?? "",
  };
}

export function PartnerFormDialog({
  partner,
  open,
  onOpenChange,
}: {
  partner?: Partner;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [form, setForm] = useState<PartnerInput>(() => toFormValues(partner));
  const createPartner = useCreatePartner();
  const updatePartner = useUpdatePartner();
  const mutation = partner ? updatePartner : createPartner;

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen);
    if (nextOpen) setForm(toFormValues(partner));
  }

  function handleSave() {
    if (!form.name.trim()) return;
    const input: PartnerInput = {
      name: form.name.trim(),
      logoUrl: emptyToNull(form.logoUrl),
      brandColor: emptyToNull(form.brandColor),
      signatoryName: emptyToNull(form.signatoryName),
      signatoryTitle: emptyToNull(form.signatoryTitle),
      sealUrl: emptyToNull(form.sealUrl),
      contactPhone: emptyToNull(form.contactPhone),
    };
    const onSuccess = () => {
      onOpenChange(false);
    };
    if (partner) {
      updatePartner.mutate({ id: partner.id, ...input }, { onSuccess });
    } else {
      createPartner.mutate(input, { onSuccess });
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{partner ? "Edit partner" : "New partner"}</DialogTitle>
        </DialogHeader>

        <label className="builder-field">
          Name
          <input
            value={form.name}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, name: event.target.value }));
            }}
            placeholder="e.g. Green Belt Cooperative"
          />
        </label>

        <div className="admin-field-row">
          <label className="builder-field">
            Logo URL <span className="builder-optional">Optional</span>
            <input
              value={form.logoUrl ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, logoUrl: event.target.value }));
              }}
              placeholder="https://…"
            />
          </label>
          <label className="builder-field">
            Brand colour <span className="builder-optional">Optional</span>
            <input
              value={form.brandColor ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, brandColor: event.target.value }));
              }}
              placeholder="#2f6b3a"
            />
          </label>
        </div>

        <div className="admin-field-row">
          <label className="builder-field">
            Signatory name <span className="builder-optional">Optional</span>
            <input
              value={form.signatoryName ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, signatoryName: event.target.value }));
              }}
            />
          </label>
          <label className="builder-field">
            Signatory title <span className="builder-optional">Optional</span>
            <input
              value={form.signatoryTitle ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, signatoryTitle: event.target.value }));
              }}
            />
          </label>
        </div>

        <div className="admin-field-row">
          <label className="builder-field">
            Seal URL <span className="builder-optional">Optional</span>
            <input
              value={form.sealUrl ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, sealUrl: event.target.value }));
              }}
              placeholder="https://…"
            />
          </label>
          <label className="builder-field">
            Contact phone (WhatsApp) <span className="builder-optional">Optional</span>
            <input
              value={form.contactPhone ?? ""}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, contactPhone: event.target.value }));
              }}
              placeholder="+2547…"
            />
          </label>
        </div>

        {mutation.isError && (
          <div className="auth-card-error" role="alert">
            {mutation.error.message}
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button disabled={!form.name.trim() || mutation.isPending} onClick={handleSave}>
            {mutation.isPending ? "Saving…" : "Save partner"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
