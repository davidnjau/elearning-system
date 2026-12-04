import type {
  AdminInstructorDetail,
  InstructorAffiliationType,
  Partner,
  PayoutFrequency,
} from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  InitialsAvatar,
} from "@centop/ui";
import { useState } from "react";

import { NumericInput } from "../../../studio/components/numeric-input.js";
import {
  useAgreementHistory,
  useCreateInstructorAgreement,
  useUpdateInstructorAffiliation,
} from "../hooks/use-admin-instructors.js";

import { commissionLabel } from "./instructor-list.js";

const CERT_TEMPLATE_LABEL: Record<string, string> = {
  CENTAFRIQUE_OWNED: "Centafrique-owned",
  CENTAFRIQUE_PARTNER: "Centafrique + Partner",
  PARTNER_ONLY: "Partner-only",
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function EditTermsDialog({
  instructor,
  open,
  onOpenChange,
}: {
  instructor: AdminInstructorDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [commissionPct, setCommissionPct] = useState(instructor.commissionBps / 100);
  const [frequency, setFrequency] = useState<PayoutFrequency>(instructor.frequency);
  const [effectiveFrom, setEffectiveFrom] = useState(todayIso());
  const createAgreement = useCreateInstructorAgreement();

  const changed =
    Math.round(commissionPct * 100) !== instructor.commissionBps ||
    frequency !== instructor.frequency;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit terms</DialogTitle>
        </DialogHeader>

        <div className="admin-field-row">
          <label className="builder-field">
            Commission (%)
            <NumericInput
              value={commissionPct}
              min={0}
              max={100}
              onChange={(value) => {
                setCommissionPct(value ?? instructor.commissionBps / 100);
              }}
            />
          </label>
          <label className="builder-field">
            Payout frequency
            <select
              className="builder-select"
              value={frequency}
              onChange={(event) => {
                setFrequency(event.target.value as PayoutFrequency);
              }}
            >
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </label>
        </div>

        <label className="builder-field">
          Effective from
          <input
            type="date"
            value={effectiveFrom}
            min={todayIso()}
            onChange={(event) => {
              setEffectiveFrom(event.target.value);
            }}
          />
        </label>

        {changed && (
          <p className="feature-note">
            From {new Date(effectiveFrom).toLocaleDateString()}, commission{" "}
            {commissionPct.toFixed(1)}% (was {(instructor.commissionBps / 100).toFixed(1)}%), paid{" "}
            {frequency.toLowerCase()} (was {instructor.frequency.toLowerCase()}).
          </p>
        )}

        {createAgreement.isError && (
          <div className="auth-card-error" role="alert">
            {createAgreement.error.message}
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
          <Button
            disabled={!changed || createAgreement.isPending}
            onClick={() => {
              createAgreement.mutate(
                {
                  id: instructor.userId,
                  commissionBps: Math.round(commissionPct * 100),
                  frequency,
                  effectiveFrom: new Date(effectiveFrom).toISOString(),
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                  },
                },
              );
            }}
          >
            {createAgreement.isPending ? "Saving…" : "Save new terms"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AffiliationControl({
  instructor,
  partners,
}: {
  instructor: AdminInstructorDetail;
  partners: Partner[];
}) {
  const [affiliationType, setAffiliationType] = useState<InstructorAffiliationType>(
    instructor.affiliationType,
  );
  const [partnerId, setPartnerId] = useState(instructor.partnerId ?? "");
  const updateAffiliation = useUpdateInstructorAffiliation();

  const changed =
    affiliationType !== instructor.affiliationType ||
    (affiliationType === "PARTNER" && partnerId !== (instructor.partnerId ?? ""));

  return (
    <div className="admin-field-row">
      <label className="builder-field">
        Affiliation
        <select
          className="builder-select"
          value={affiliationType}
          onChange={(event) => {
            setAffiliationType(event.target.value as InstructorAffiliationType);
          }}
        >
          <option value="INDIVIDUAL">Individual</option>
          <option value="PARTNER">Partner organisation</option>
          <option value="CENTAFRIQUE">Centafrique (in-house)</option>
        </select>
      </label>
      {affiliationType === "PARTNER" && (
        <label className="builder-field">
          Partner organisation
          <select
            className="builder-select"
            value={partnerId}
            onChange={(event) => {
              setPartnerId(event.target.value);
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
      <Button
        variant="outline"
        size="sm"
        disabled={
          !changed || (affiliationType === "PARTNER" && !partnerId) || updateAffiliation.isPending
        }
        onClick={() => {
          updateAffiliation.mutate({
            id: instructor.userId,
            affiliationType,
            partnerId: affiliationType === "PARTNER" ? partnerId : undefined,
          });
        }}
      >
        {updateAffiliation.isPending ? "Saving…" : "Save affiliation"}
      </Button>
    </div>
  );
}

export function InstructorDetail({
  instructor,
  partners,
}: {
  instructor: AdminInstructorDetail;
  partners: Partner[];
}) {
  const [editingTerms, setEditingTerms] = useState(false);
  const { data: history } = useAgreementHistory(instructor.userId);

  return (
    <div className="admin-panel admin-detail">
      <div className="admin-detail-header">
        <InitialsAvatar name={instructor.name} />
        <div>
          <h2>{instructor.name}</h2>
          <p className="feature-note">{instructor.email}</p>
        </div>
        <span className={`approval-status admin-status-${instructor.status.toLowerCase()}`}>
          {instructor.status.toLowerCase().replace("_", " ")}
        </span>
      </div>

      <section className="admin-detail-section">
        <span className="eyebrow">Affiliation</span>
        <AffiliationControl instructor={instructor} partners={partners} />
      </section>

      <section className="admin-detail-section">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">Commission &amp; payout</span>
            <h3>
              {commissionLabel(instructor)} · paid {instructor.frequency.toLowerCase()}
            </h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingTerms(true);
            }}
          >
            Edit terms
          </Button>
        </div>
        {history && history.length > 0 && (
          <ul className="admin-agreement-history">
            {history.map((agreement) => (
              <li key={agreement.id}>
                {(agreement.commissionBps / 100).toFixed(1)}% ·{" "}
                {agreement.payoutFrequency.toLowerCase()} · from{" "}
                {new Date(agreement.effectiveFrom).toLocaleDateString()}
                {agreement.effectiveTo
                  ? ` to ${new Date(agreement.effectiveTo).toLocaleDateString()}`
                  : " (current)"}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="admin-detail-section">
        <span className="eyebrow">Courses &amp; certificate template</span>
        {instructor.courses.length === 0 ? (
          <p className="feature-note">No courses yet.</p>
        ) : (
          <ul className="admin-course-list">
            {instructor.courses.map((course) => (
              <li key={course.id}>
                <span>{course.title}</span>
                <span className="admin-cert-template-chip">
                  {CERT_TEMPLATE_LABEL[course.certificateTemplate]}
                  {course.certificateTemplateOverride ? " (override)" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <EditTermsDialog instructor={instructor} open={editingTerms} onOpenChange={setEditingTerms} />
    </div>
  );
}
