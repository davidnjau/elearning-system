import type { CohortMember } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InitialsAvatar,
} from "@centop/ui";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";

import {
  useAddCohortMember,
  useCohortMembers,
  useRemoveCohortMember,
  useUpdateCohortMemberRole,
} from "../hooks/use-cohorts.js";

function roleLabel(member: CohortMember, ownerId: string): string {
  if (member.userId === ownerId) return "Owner";
  return member.role === "ADMIN" ? "Admin" : "Member";
}

function MemberDetailsDialog({
  member,
  ownerId,
  onOpenChange,
}: {
  member: CohortMember | undefined;
  ownerId: string;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(member)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{member?.name}</DialogTitle>
        </DialogHeader>
        {member && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Role</dt>
              <dd>{roleLabel(member, ownerId)}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd>{new Date(member.addedAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RemoveMemberDialog({
  member,
  onCancel,
  onConfirm,
  isPending,
}: {
  member: CohortMember | undefined;
  onCancel: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <Dialog
      open={Boolean(member)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove {member?.name} from this cohort?</DialogTitle>
        </DialogHeader>
        <p className="feature-note">
          They'll lose access to this cohort's conversation. This can't be undone.
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="destructive" disabled={isPending} onClick={onConfirm}>
            {isPending ? "Removing…" : "Remove from cohort"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CohortMembersPanel({
  cohortId,
  ownerId,
  canManage,
}: {
  cohortId: string;
  ownerId: string;
  canManage: boolean;
}) {
  const { data: members } = useCohortMembers(cohortId);
  const addMember = useAddCohortMember(cohortId);
  const updateRole = useUpdateCohortMemberRole(cohortId);
  const removeMember = useRemoveCohortMember(cohortId);
  const [identifier, setIdentifier] = useState("");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const viewing = members?.find((member) => member.userId === viewingId);
  const removing = members?.find((member) => member.userId === removingId);

  function handleAdd() {
    const value = identifier.trim();
    if (!value) return;
    const isEmail = value.includes("@") && !value.includes("@c.us");
    addMember.mutate(
      isEmail ? { email: value, role: "MEMBER" } : { phone: value, role: "MEMBER" },
      {
        onSuccess: () => {
          setIdentifier("");
        },
      },
    );
  }

  return (
    <div className="admin-panel">
      {canManage && (
        <label className="builder-field">
          Add a member by email or phone
          <div className="cohort-add-member-row">
            <input
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleAdd();
              }}
              placeholder="learner@example.com"
            />
            <Button disabled={!identifier.trim() || addMember.isPending} onClick={handleAdd}>
              {addMember.isPending ? "Adding…" : "Add member"}
            </Button>
          </div>
        </label>
      )}
      {addMember.isError && (
        <div className="auth-card-error" role="alert">
          {addMember.error.message}
        </div>
      )}

      {!members || members.length === 0 ? (
        <p className="feature-note">No members yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {members.map((member) => (
            <div key={member.userId} className="dashboard-goal admin-instructor-row">
              <button
                type="button"
                className="cohort-member-identity"
                onClick={() => {
                  setViewingId(member.userId);
                }}
              >
                {member.avatarUrl ? (
                  <img
                    src={member.avatarUrl}
                    alt={member.name}
                    className="image-upload-preview-circle"
                  />
                ) : (
                  <InitialsAvatar name={member.name} />
                )}
                <div className="studio-draft-copy">
                  <label>{member.name}</label>
                  <small>{roleLabel(member, ownerId)}</small>
                </div>
              </button>
              {member.role === "ADMIN" && (
                <span className="approval-status admin-status-active">Admin</span>
              )}
              {canManage && member.userId !== ownerId && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="admin-row-menu-trigger"
                      aria-label={`More actions for ${member.name}`}
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {member.role === "MEMBER" ? (
                      <DropdownMenuItem
                        onSelect={() => {
                          updateRole.mutate({ userId: member.userId, role: "ADMIN" });
                        }}
                      >
                        Make cohort admin
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onSelect={() => {
                          updateRole.mutate({ userId: member.userId, role: "MEMBER" });
                        }}
                      >
                        Remove admin role
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => {
                        setRemovingId(member.userId);
                      }}
                    >
                      Remove from cohort
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ))}
        </div>
      )}

      <MemberDetailsDialog
        member={viewing}
        ownerId={ownerId}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
      <RemoveMemberDialog
        member={removing}
        isPending={removeMember.isPending}
        onCancel={() => {
          setRemovingId(null);
        }}
        onConfirm={() => {
          if (removingId) {
            removeMember.mutate(removingId, {
              onSuccess: () => {
                setRemovingId(null);
              },
            });
          }
        }}
      />
    </div>
  );
}
