import type { MeResponse } from "@centop/contracts";
import { Button } from "@centop/ui";
import { useState } from "react";

import { useUpdateProfile } from "../hooks/use-update-profile.js";

function toFormValues(user: MeResponse) {
  return {
    name: user.name,
    email: user.email ?? "",
    phone: user.phone ?? "",
  };
}

export function ProfileDetailsForm({ user }: { user: MeResponse }) {
  const [form, setForm] = useState(() => toFormValues(user));
  const updateProfile = useUpdateProfile();

  function handleSave() {
    if (!form.name.trim() || !form.email.trim()) return;
    updateProfile.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() ? form.phone.trim() : null,
    });
  }

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">My Profile</span>
          <h2>Your details.</h2>
        </div>
      </div>

      <label className="builder-field">
        Full name
        <input
          value={form.name}
          onChange={(event) => {
            setForm((prev) => ({ ...prev, name: event.target.value }));
          }}
        />
      </label>

      <div className="admin-field-row">
        <label className="builder-field">
          Email address
          <input
            type="email"
            value={form.email}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, email: event.target.value }));
            }}
          />
        </label>
        <label className="builder-field">
          Phone number <span className="builder-optional">Optional</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(event) => {
              setForm((prev) => ({ ...prev, phone: event.target.value }));
            }}
            placeholder="+2547…"
          />
        </label>
      </div>

      <div className="approval-roles">
        {user.roles.map((role) => (
          <span className="approval-status" key={role}>
            {role.toLowerCase()}
          </span>
        ))}
      </div>

      {updateProfile.isError && (
        <div className="auth-card-error" role="alert">
          {updateProfile.error.message}
        </div>
      )}
      {updateProfile.isSuccess && <p className="feature-note">Saved!</p>}

      <Button
        className="mt-5"
        disabled={!form.name.trim() || !form.email.trim() || updateProfile.isPending}
        onClick={handleSave}
      >
        {updateProfile.isPending ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
