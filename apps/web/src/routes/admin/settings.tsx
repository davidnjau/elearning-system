import { Button } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { useId, useState } from "react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../features/admin/admin-gate.js";
import {
  usePlatformSettings,
  useUpdatePlatformSettings,
} from "../../features/platform/hooks/use-platform-settings.js";
import { ImageUploadField } from "../../features/uploads/components/image-upload-field.js";

export const Route = createFileRoute("/admin/settings")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  head: () => ({ meta: [{ title: "Settings · Admin · CENTOP ACADEMY" }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminSettingsContent />;
}

function AdminSettingsContent() {
  const { data: platformSettings } = usePlatformSettings();
  const updateSettings = useUpdatePlatformSettings();
  const [name, setName] = useState(platformSettings.name);
  const [logoUrl, setLogoUrl] = useState(platformSettings.logoUrl);
  const nameId = useId();

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>Platform settings.</h1>
            <p>What learners, instructors and partners see as the name and logo of this site.</p>
          </div>
        </div>

        <div className="admin-panel">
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
            <ImageUploadField label="Logo" value={logoUrl} onChange={setLogoUrl} />
          </div>

          {updateSettings.isError && (
            <div className="auth-card-error" role="alert" style={{ marginTop: 14 }}>
              {updateSettings.error.message}
            </div>
          )}
          {updateSettings.isSuccess && (
            <p className="feature-note" style={{ marginTop: 14 }}>
              Saved.
            </p>
          )}

          <div style={{ marginTop: 14 }}>
            <Button
              disabled={updateSettings.isPending || !name.trim()}
              onClick={() => {
                updateSettings.mutate({ name: name.trim(), logoUrl });
              }}
            >
              {updateSettings.isPending ? "Saving…" : "Save settings"}
            </Button>
          </div>
        </div>
      </section>
    </AppPageFrame>
  );
}
