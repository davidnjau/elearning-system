import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InitialsAvatar,
} from "@centop/ui";
import { MoreHorizontal, UserPlus } from "lucide-react";
import { useState } from "react";

import {
  useAddCohortMember,
  useCohortMembers,
  useRemoveCohortMember,
  useUpdateCohortMemberRole,
} from "../hooks/use-cohorts.js";

export function CohortMembersPanel({
  cohortId,
  canManage,
}: {
  cohortId: string;
  canManage: boolean;
}) {
  const { data: members } = useCohortMembers(cohortId);
  const addMember = useAddCohortMember(cohortId);
  const updateRole = useUpdateCohortMemberRole(cohortId);
  const removeMember = useRemoveCohortMember(cohortId);
  const [identifier, setIdentifier] = useState("");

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
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Members</span>
          <h2>{members?.length ?? 0} in this cohort.</h2>
        </div>
      </div>

      {canManage && (
        <div className="admin-search-field">
          <label className="builder-field">
            Add a member by email or phone
            <div className="admin-field-row">
              <input
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                }}
                placeholder="learner@example.com or 0737107001"
              />
              <button type="button" className="admin-row-menu-trigger" onClick={handleAdd}>
                <UserPlus size={16} />
              </button>
            </div>
          </label>
          {addMember.isError && (
            <div className="auth-card-error" role="alert">
              {addMember.error.message}
            </div>
          )}
        </div>
      )}

      {!members || members.length === 0 ? (
        <p className="feature-note">No members yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {members.map((member) => (
            <div key={member.userId} className="dashboard-goal admin-instructor-row">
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
              </div>
              <span
                className={`approval-status admin-status-${member.role === "ADMIN" ? "active" : "suspended"}`}
              >
                {member.role.toLowerCase()}
              </span>
              {canManage && (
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
                        removeMember.mutate(member.userId);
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
    </div>
  );
}
