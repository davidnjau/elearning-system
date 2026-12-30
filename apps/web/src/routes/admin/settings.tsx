import type { HomeContent } from "@centop/contracts";
import { Button } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { useId, useState } from "react";

import { HomeContentForm } from "../../features/platform/components/home-content-form.js";
import {
  usePlatformSettings,
  useUpdatePlatformSettings,
} from "../../features/platform/hooks/use-platform-settings.js";
import { ImageUploadField } from "../../features/uploads/components/image-upload-field.js";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Settings · Admin · CENTOP ACADEMY" }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { data: platformSettings } = usePlatformSettings();
  const updateSettings = useUpdatePlatformSettings();
  const [name, setName] = useState(platformSettings.name);
  const [logoUrl, setLogoUrl] = useState(platformSettings.logoUrl);
  const [content, setContent] = useState<HomeContent>(platformSettings.homeContent);
  const [mpesaPaybillNumber, setMpesaPaybillNumber] = useState(
    platformSettings.mpesaPaybillNumber ?? "",
  );
  const nameId = useId();
  const paybillId = useId();

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Platform settings.</h1>
          <p>
            The platform's name and logo, plus every piece of wording on the home page — headline,
            scrolling topics, section headings and the three "how it works" steps.
          </p>
        </div>
      </div>

      <div className="admin-panel">
        <h3>Brand.</h3>
        <label className="builder-field" htmlFor={nameId}>
          Platform name
          <input
            id={nameId}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </label>

        <div style={{ marginTop: 14 }}>
          <ImageUploadField label="Logo" value={logoUrl} onChange={setLogoUrl} shape="logo" />
        </div>
      </div>

      <div className="admin-panel">
        <h3>Payments.</h3>
        <p className="feature-note">
          Shown to learners as the paybill number in manual M-Pesa payment instructions — no payment
          gateway is connected yet, so this is purely informational.
        </p>
        <label className="builder-field" htmlFor={paybillId}>
          M-Pesa paybill number
          <input
            id={paybillId}
            value={mpesaPaybillNumber}
            onChange={(event) => {
              setMpesaPaybillNumber(event.target.value);
            }}
            placeholder="e.g. 123456"
          />
        </label>
      </div>

      <HomeContentForm content={content} onChange={setContent} />

      <div className="admin-panel">
        {updateSettings.isError && (
          <div className="auth-card-error" role="alert">
            {updateSettings.error.message}
          </div>
        )}
        {updateSettings.isSuccess && <p className="feature-note">Saved.</p>}

        <Button
          disabled={updateSettings.isPending || !name.trim()}
          onClick={() => {
            updateSettings.mutate({
              name: name.trim(),
              logoUrl,
              homeContent: content,
              mpesaPaybillNumber: mpesaPaybillNumber.trim() ? mpesaPaybillNumber.trim() : null,
            });
          }}
        >
          {updateSettings.isPending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </>
  );
}
