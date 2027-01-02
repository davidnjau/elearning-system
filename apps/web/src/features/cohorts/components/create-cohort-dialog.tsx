import type { CohortPostingPolicy } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Textarea,
} from "@centop/ui";
import { useState } from "react";

import { useCreateCohort } from "../hooks/use-cohorts.js";

type ExpiryPreset = "30" | "90" | "custom";

function addDays(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function CreateCohortDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [postingPolicy, setPostingPolicy] = useState<CohortPostingPolicy>("EVERYONE");
  const [expiryPreset, setExpiryPreset] = useState<ExpiryPreset>("30");
  const [customDate, setCustomDate] = useState(() => toDateInputValue(addDays(30)));
  const create = useCreateCohort();

  const expiryDate =
    expiryPreset === "30"
      ? addDays(30)
      : expiryPreset === "90"
        ? addDays(90)
        : new Date(customDate);

  function reset() {
    setName("");
    setDescription("");
    setPostingPolicy("EVERYONE");
    setExpiryPreset("30");
    setCustomDate(toDateInputValue(addDays(30)));
    create.reset();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New cohort</DialogTitle>
        </DialogHeader>
        <p className="feature-note">Only the name is required. You can change everything later.</p>

        <label className="builder-field">
          Name
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
            placeholder="e.g. Jan 2027 Water-Wise Irrigation cohort"
          />
        </label>

        <label className="builder-field">
          Description <span className="builder-optional">Optional</span>
          <Textarea
            rows={2}
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
            }}
            placeholder="What is this cohort for?"
          />
        </label>

        <div className="cert-radio-group" role="radiogroup" aria-label="Who can post">
          <label className="cert-radio">
            <input
              type="radio"
              name="postingPolicy"
              aria-label="Everyone"
              checked={postingPolicy === "EVERYONE"}
              onChange={() => {
                setPostingPolicy("EVERYONE");
              }}
            />
            <span>
              <strong>Everyone</strong>
              <p>All members can send messages</p>
            </span>
          </label>
          <label className="cert-radio">
            <input
              type="radio"
              name="postingPolicy"
              aria-label="Admins only"
              checked={postingPolicy === "ADMIN_ONLY"}
              onChange={() => {
                setPostingPolicy("ADMIN_ONLY");
              }}
            />
            <span>
              <strong>Admins only</strong>
              <p>Members can read, admins post</p>
            </span>
          </label>
        </div>

        <span className="builder-field-label">Expires</span>
        <div className="cohort-expiry-presets">
          <Button
            type="button"
            variant={expiryPreset === "30" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setExpiryPreset("30");
            }}
          >
            30 days
          </Button>
          <Button
            type="button"
            variant={expiryPreset === "90" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setExpiryPreset("90");
            }}
          >
            90 days
          </Button>
          <Button
            type="button"
            variant={expiryPreset === "custom" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setExpiryPreset("custom");
            }}
          >
            Pick a date
          </Button>
        </div>
        {expiryPreset === "custom" && (
          <input
            type="date"
            value={customDate}
            min={toDateInputValue(new Date())}
            onChange={(event) => {
              setCustomDate(event.target.value);
            }}
          />
        )}
        <p className="feature-note">
          Ends on{" "}
          {expiryDate.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>

        {create.isError && (
          <div className="auth-card-error" role="alert">
            {create.error.message}
          </div>
        )}

        <DialogFooter>
          <span className="cohort-dialog-hint">{!name.trim() && "Add a name to continue"}</span>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={!name.trim() || create.isPending}
            onClick={() => {
              create.mutate(
                {
                  name: name.trim(),
                  description: description.trim() || undefined,
                  postingPolicy,
                  expiresAt: expiryDate.toISOString(),
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                    reset();
                  },
                },
              );
            }}
          >
            {create.isPending ? "Creating…" : "Create cohort"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
