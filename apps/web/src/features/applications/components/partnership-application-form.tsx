import type { ApplicantType, ApplicationTimeCommitment } from "@centop/contracts";
import { Button, Label, Textarea } from "@centop/ui";
import { CheckCircle2 } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";

import { stringField } from "../../../lib/form-data.js";
import { useSubmitPartnershipApplication } from "../hooks/use-partnership-application.js";

const TIME_COMMITMENT_OPTIONS: { value: ApplicationTimeCommitment; label: string }[] = [
  { value: "UNDER_5H", label: "Under 5 hours a week" },
  { value: "FIVE_TO_10H", label: "5–10 hours a week" },
  { value: "TEN_TO_20H", label: "10–20 hours a week" },
  { value: "OVER_20H", label: "More than 20 hours a week" },
];

export function PartnershipApplicationForm() {
  const [applicantType, setApplicantType] = useState<ApplicantType>("INDIVIDUAL_INSTRUCTOR");
  const submit = useSubmitPartnershipApplication();
  const fullNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const locationId = useId();
  const linkedinId = useId();
  const backgroundId = useId();
  const organisationNameId = useId();
  const expertiseAreasId = useId();
  const experienceExamplesId = useId();
  const timeCommitmentId = useId();
  const motivationId = useId();
  const additionalInfoId = useId();

  if (submit.isSuccess) {
    return (
      <div className="auth-card">
        <span className="auth-card-icon">
          <CheckCircle2 size={19} />
        </span>
        <h1>Thanks for applying.</h1>
        <p>
          Our team will review your application and get back to you — by WhatsApp if you gave a
          phone number, otherwise by email.
        </p>
      </div>
    );
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submit.mutate({
      applicantType,
      fullName: stringField(data, "fullName"),
      email: stringField(data, "email").trim() || undefined,
      phone: stringField(data, "phone").trim() || undefined,
      location: stringField(data, "location"),
      linkedinOrWebsite: stringField(data, "linkedinOrWebsite").trim() || undefined,
      background: stringField(data, "background"),
      organisationName: stringField(data, "organisationName").trim() || undefined,
      expertiseAreas: stringField(data, "expertiseAreas"),
      experienceExamples: stringField(data, "experienceExamples"),
      timeCommitment: stringField(data, "timeCommitment") as ApplicationTimeCommitment,
      motivation: stringField(data, "motivation"),
      additionalInfo: stringField(data, "additionalInfo").trim() || undefined,
    });
  }

  return (
    <div className="auth-card auth-card-wide">
      <h1>Partner with us.</h1>
      <p>
        Teach on CENTOP Academy, or bring your organisation on board as a partner. Tell us about
        yourself below — our team reviews every application and runs a background check before
        approving.
      </p>

      {submit.isError && (
        <div className="auth-card-error" role="alert">
          {submit.error.message || "Could not submit your application"}
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="cert-radio-group" role="radiogroup" aria-label="Applying as">
          <label className="cert-radio">
            <input
              type="radio"
              name="applicantType"
              aria-label="Individual instructor"
              checked={applicantType === "INDIVIDUAL_INSTRUCTOR"}
              onChange={() => {
                setApplicantType("INDIVIDUAL_INSTRUCTOR");
              }}
            />
            <span>
              <strong>Individual instructor</strong>
              <p>I want to teach my own courses on CENTOP Academy.</p>
            </span>
          </label>
          <label className="cert-radio">
            <input
              type="radio"
              name="applicantType"
              aria-label="Partner organisation"
              checked={applicantType === "PARTNER_ORGANISATION"}
              onChange={() => {
                setApplicantType("PARTNER_ORGANISATION");
              }}
            />
            <span>
              <strong>Partner organisation</strong>
              <p>My organisation (co-op, NGO, training provider…) wants to partner with CENTOP.</p>
            </span>
          </label>
        </div>

        <span className="eyebrow">About you</span>

        <Label htmlFor={fullNameId}>Full name</Label>
        <input id={fullNameId} name="fullName" required placeholder="Your full name" />

        <Label htmlFor={emailId}>Email address</Label>
        <input id={emailId} name="email" type="email" placeholder="you@example.com" />

        <Label htmlFor={phoneId}>Phone number (WhatsApp)</Label>
        <input id={phoneId} name="phone" type="tel" placeholder="e.g. 0737107001" />
        <p className="builder-optional">
          Give at least one of email or phone — decisions are sent over WhatsApp when a phone number
          is given.
        </p>

        <Label htmlFor={locationId}>Where are you currently based?</Label>
        <input id={locationId} name="location" required placeholder="e.g. Nairobi, Kenya" />

        <Label htmlFor={linkedinId}>LinkedIn profile or professional website</Label>
        <input id={linkedinId} name="linkedinOrWebsite" placeholder="https://…" />

        {applicantType === "PARTNER_ORGANISATION" && (
          <>
            <Label htmlFor={organisationNameId}>Organisation name</Label>
            <input
              id={organisationNameId}
              name="organisationName"
              required
              placeholder="e.g. Green Belt Cooperative"
            />
          </>
        )}

        <Label htmlFor={backgroundId}>
          Your current role, professional background and organisation
        </Label>
        <Textarea id={backgroundId} name="background" rows={3} required />

        <span className="eyebrow">What we could build together</span>

        <Label htmlFor={expertiseAreasId}>
          What would you teach, or what could your organisation bring to CENTOP?
        </Label>
        <Textarea id={expertiseAreasId} name="expertiseAreas" rows={3} required />

        <Label htmlFor={experienceExamplesId}>
          Share one or two concrete examples of results you've delivered
        </Label>
        <Textarea id={experienceExamplesId} name="experienceExamples" rows={3} required />

        <Label htmlFor={timeCommitmentId}>What time could you realistically commit weekly?</Label>
        <select id={timeCommitmentId} name="timeCommitment" className="builder-select" required>
          {TIME_COMMITMENT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <Label htmlFor={motivationId}>What would make this partnership worthwhile for you?</Label>
        <Textarea id={motivationId} name="motivation" rows={3} required />

        <Label htmlFor={additionalInfoId}>
          Anything else you'd like us to know? <span className="builder-optional">Optional</span>
        </Label>
        <Textarea id={additionalInfoId} name="additionalInfo" rows={3} />

        <Button type="submit" disabled={submit.isPending}>
          {submit.isPending ? "Submitting…" : "Submit application"}
        </Button>
      </form>
    </div>
  );
}
