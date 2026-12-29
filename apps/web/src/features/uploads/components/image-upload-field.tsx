import { useId } from "react";

import { useImageUpload } from "../hooks/use-image-upload.js";

const PREVIEW_CLASS = {
  circle: "image-upload-preview-circle",
  square: "image-upload-preview",
  // Logos are often non-square with transparent padding — unlike thumbnails,
  // they must never be cropped or stretched to fill a fixed box.
  logo: "image-upload-preview-logo",
} as const;

export function ImageUploadField({
  label,
  value,
  onChange,
  shape = "square",
}: {
  label: string;
  value: string | null;
  onChange: (url: string) => void;
  shape?: "circle" | "square" | "logo";
}) {
  const inputId = useId();
  const upload = useImageUpload();

  return (
    <div className="builder-field">
      <label htmlFor={inputId}>{label}</label>
      {value && <img src={value} alt={`${label} preview`} className={PREVIEW_CLASS[shape]} />}
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          upload.mutate(file, {
            onSuccess: (result) => {
              onChange(result.url);
            },
          });
        }}
      />
      {upload.isPending && <p className="feature-note">Uploading…</p>}
      {upload.isError && (
        <div className="auth-card-error" role="alert">
          {upload.error.message}
        </div>
      )}
    </div>
  );
}
