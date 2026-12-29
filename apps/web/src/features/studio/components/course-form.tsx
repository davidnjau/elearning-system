import type { CertificateMode, CourseFormat } from "@centop/contracts";

import { ImageUploadField } from "../../uploads/components/image-upload-field.js";

import { NumericInput } from "./numeric-input.js";

export interface CourseFormValues {
  title: string;
  description: string;
  categorySlug: string;
  format: CourseFormat;
  priceKsh: number;
  certificateMode: CertificateMode;
  certificateMinScorePct: number | null;
  thumbnailUrl: string | null;
}

const CATEGORIES = [
  { slug: "agriculture", name: "Agriculture" },
  { slug: "sustainability", name: "Sustainability" },
  { slug: "business-skills", name: "Business skills" },
];

const CERTIFICATE_OPTIONS: { value: CertificateMode; title: string; description: string }[] = [
  {
    value: "AUTO",
    title: "Issue automatically when a learner completes the course",
    description: "Learner gets a certificate immediately.",
  },
  {
    value: "INSTRUCTOR_APPROVAL",
    title: "I review and approve each certificate",
    description: "You review and approve each certificate before it's issued.",
  },
  {
    value: "NONE",
    title: "No certificate",
    description: "No certificate is issued for this course.",
  },
];

export function CourseForm({
  values,
  onChange,
}: {
  values: CourseFormValues;
  onChange: (patch: Partial<CourseFormValues>) => void;
}) {
  return (
    <div className="builder-course-fields">
      <section className="builder-settings-card">
        <h3>Course details</h3>
        <p className="feature-note">Set how learners find and access this course.</p>
        <label className="builder-field">
          Description
          <textarea
            rows={4}
            value={values.description}
            placeholder="What will learners get out of this course?"
            onChange={(event) => {
              onChange({ description: event.target.value });
            }}
          />
        </label>
        <div className="builder-course-meta">
          <label className="builder-field">
            Category
            <select
              className="builder-select"
              value={values.categorySlug}
              onChange={(event) => {
                onChange({ categorySlug: event.target.value });
              }}
            >
              {CATEGORIES.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="builder-field">
            Format
            <select
              className="builder-select"
              value={values.format}
              onChange={(event) => {
                onChange({ format: event.target.value as CourseFormat });
              }}
            >
              <option value="SELF_PACED">Self-paced</option>
              <option value="LIVE">Live</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </label>
          <label className="builder-field">
            Price (KSh, 0 = free)
            <NumericInput
              value={values.priceKsh}
              min={0}
              onChange={(value) => {
                onChange({ priceKsh: value ?? 0 });
              }}
            />
          </label>
        </div>
        <ImageUploadField
          label="Thumbnail"
          value={values.thumbnailUrl}
          onChange={(url) => {
            onChange({ thumbnailUrl: url });
          }}
        />
      </section>

      <section className="builder-settings-card">
        <h3>Certificate</h3>
        <p className="feature-note">Choose when a certificate is issued to a learner.</p>
        <div className="cert-radio-group" role="radiogroup" aria-label="Certificate policy">
          {CERTIFICATE_OPTIONS.map((option) => (
            <label className="cert-radio" key={option.value}>
              <input
                type="radio"
                name="certificateMode"
                aria-label={option.title}
                checked={values.certificateMode === option.value}
                onChange={() => {
                  onChange({ certificateMode: option.value });
                }}
              />
              <span>
                <strong>{option.title}</strong>
                <p>{option.description}</p>
              </span>
            </label>
          ))}
        </div>
        {values.certificateMode !== "NONE" && (
          <label className="builder-field">
            Minimum average quiz score for a certificate (%, optional)
            <NumericInput
              value={values.certificateMinScorePct}
              min={1}
              max={100}
              allowNull
              placeholder="No minimum"
              onChange={(value) => {
                onChange({ certificateMinScorePct: value });
              }}
            />
          </label>
        )}
      </section>
    </div>
  );
}
