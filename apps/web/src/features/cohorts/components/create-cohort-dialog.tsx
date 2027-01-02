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
import { Plus } from "lucide-react";
import { useState } from "react";

import { useCreateCohort } from "../hooks/use-cohorts.js";

function defaultExpiry(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 16);
}

export function CreateCohortDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [postingPolicy, setPostingPolicy] = useState<CohortPostingPolicy>("EVERYONE");
  const [expiresAt, setExpiresAt] = useState(defaultExpiry);
  const create = useCreateCohort();

  function reset() {
    setName("");
    setDescription("");
    setPostingPolicy("EVERYONE");
    setExpiresAt(defaultExpiry());
    create.reset();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) reset();
      }}
    >
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        <Plus size={15} /> New cohort
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New cohort</DialogTitle>
        </DialogHeader>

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
          />
        </label>

        <div className="admin-field-row">
          <label className="builder-field">
            Who can post
            <select
              className="builder-select"
              value={postingPolicy}
              onChange={(event) => {
                setPostingPolicy(event.target.value as CohortPostingPolicy);
              }}
            >
              <option value="EVERYONE">Everyone in the cohort</option>
              <option value="ADMIN_ONLY">Cohort admins only</option>
            </select>
          </label>
          <label className="builder-field">
            Expires
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(event) => {
                setExpiresAt(event.target.value);
              }}
            />
          </label>
        </div>

        {create.isError && (
          <div className="auth-card-error" role="alert">
            {create.error.message}
          </div>
        )}

        <DialogFooter>
          <Button
            disabled={!name.trim() || !expiresAt || create.isPending}
            onClick={() => {
              create.mutate(
                {
                  name: name.trim(),
                  description: description.trim() || undefined,
                  postingPolicy,
                  expiresAt: new Date(expiresAt).toISOString(),
                },
                {
                  onSuccess: () => {
                    setOpen(false);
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
