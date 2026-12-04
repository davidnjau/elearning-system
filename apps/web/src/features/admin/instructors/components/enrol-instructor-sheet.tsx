import type { InstructorAffiliationType, PayoutFrequency, Partner } from "@centop/contracts";
import {
  Button,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Textarea,
} from "@centop/ui";
import { Plus } from "lucide-react";
import { useState } from "react";

import { NumericInput } from "../../../studio/components/numeric-input.js";
import { useInviteInstructor } from "../hooks/use-admin-instructors.js";

const DEFAULT_COMMISSION_PCT = 30;

const AFFILIATION_OPTIONS: {
  value: InstructorAffiliationType;
  title: string;
  description: string;
}[] = [
  {
    value: "INDIVIDUAL",
    title: "Individual",
    description: "A freelance instructor teaching under their own name.",
  },
  {
    value: "PARTNER",
    title: "Partner organisation",
    description: "Co-branded with a partner org's logo, name and signatory.",
  },
  {
    value: "CENTAFRIQUE",
    title: "Centafrique (in-house)",
    description: "Staff of Centafrique — no revenue-share payout applies.",
  },
];

function emptyForm() {
  return {
    email: "",
    name: "",
    commissionPct: DEFAULT_COMMISSION_PCT,
    frequency: "MONTHLY" as PayoutFrequency,
    affiliationType: "INDIVIDUAL" as InstructorAffiliationType,
    partnerId: "",
    message: "",
  };
}

export function EnrolInstructorSheet({ partners }: { partners: Partner[] }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const invite = useInviteInstructor();

  const canSubmit = form.email.trim().length > 0 && form.name.trim().length > 0;

  function handleSubmit() {
    if (!canSubmit) return;
    invite.mutate(
      {
        email: form.email.trim(),
        name: form.name.trim(),
        commissionBps: Math.round(form.commissionPct * 100),
        frequency: form.frequency,
        affiliationType: form.affiliationType,
        partnerId: form.affiliationType === "PARTNER" ? form.partnerId : undefined,
        message: form.message.trim() || undefined,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setForm(emptyForm());
        },
      },
    );
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) invite.reset();
      }}
    >
      <SheetTrigger asChild>
        <Button>
          <Plus size={15} /> Enrol instructor
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="admin-sheet-content">
        <SheetHeader>
          <SheetTitle>Enrol an instructor</SheetTitle>
        </SheetHeader>

        <label className="builder-field">
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, email: event.target.value }));
            }}
            placeholder="instructor@example.com"
          />
        </label>

        <label className="builder-field">
          Name
          <input
            value={form.name}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, name: event.target.value }));
            }}
            placeholder="e.g. Baraka Ouma"
          />
        </label>

        <div className="admin-field-row">
          <label className="builder-field">
            Commission (%)
            <NumericInput
              value={form.commissionPct}
              min={0}
              max={100}
              onChange={(value) => {
                setForm((prev) => ({ ...prev, commissionPct: value ?? DEFAULT_COMMISSION_PCT }));
              }}
            />
          </label>
          <label className="builder-field">
            Payout frequency
            <select
              className="builder-select"
              value={form.frequency}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, frequency: event.target.value as PayoutFrequency }));
              }}
            >
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </label>
        </div>

        <div className="cert-radio-group" role="radiogroup" aria-label="Affiliation">
          {AFFILIATION_OPTIONS.map((option) => (
            <label className="cert-radio" key={option.value}>
              <input
                type="radio"
                name="affiliationType"
                aria-label={option.title}
                checked={form.affiliationType === option.value}
                onChange={() => {
                  setForm((prev) => ({ ...prev, affiliationType: option.value }));
                }}
              />
              <span>
                <strong>{option.title}</strong>
                <p>{option.description}</p>
              </span>
            </label>
          ))}
        </div>

        {form.affiliationType === "PARTNER" && (
          <label className="builder-field">
            Partner organisation
            <select
              className="builder-select"
              value={form.partnerId}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, partnerId: event.target.value }));
              }}
            >
              <option value="">Select a partner…</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="builder-field">
          Message <span className="builder-optional">Optional</span>
          <Textarea
            rows={3}
            value={form.message}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, message: event.target.value }));
            }}
            placeholder="A short welcome note included in the invite."
          />
        </label>

        {invite.isError && (
          <div className="auth-card-error" role="alert">
            {invite.error.message}
          </div>
        )}

        <SheetFooter>
          <Button disabled={!canSubmit || invite.isPending} onClick={handleSubmit}>
            {invite.isPending ? "Sending…" : "Send invite"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
