import type {
  ApplicantType,
  Partner,
  PartnershipApplication,
  PartnershipApplicationStatus,
  PayoutFrequency,
} from "@centop/contracts";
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
  Textarea,
} from "@centop/ui";
import { CheckCircle2, Eye, MoreHorizontal } from "lucide-react";
import { useState } from "react";

import { NumericInput } from "../../../studio/components/numeric-input.js";
import {
  useAdminApplications,
  useApproveApplication,
  useRejectApplication,
} from "../hooks/use-admin-applications.js";

const TABS: { value: PartnershipApplicationStatus; label: string }[] = [
  { value: "PENDING", label: "Waiting Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const APPLICANT_TYPE_LABEL: Record<ApplicantType, string> = {
  INDIVIDUAL_INSTRUCTOR: "Individual instructor",
  PARTNER_ORGANISATION: "Partner organisation",
};

const DEFAULT_COMMISSION_PCT = 30;

function ApplicationDetailsDialog({
  application,
  onOpenChange,
}: {
  application: PartnershipApplication | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(application)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{application?.fullName}</DialogTitle>
        </DialogHeader>
        {application && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Type</dt>
              <dd>{APPLICANT_TYPE_LABEL[application.applicantType]}</dd>
            </div>
            {application.organisationName && (
              <div>
                <dt>Organisation</dt>
                <dd>{application.organisationName}</dd>
              </div>
            )}
            <div>
              <dt>Contact</dt>
              <dd>{application.email ?? application.phone ?? "Not set"}</dd>
            </div>
            <div>
              <dt>Time commitment</dt>
              <dd>{application.timeCommitment.replaceAll("_", " ").toLowerCase()}</dd>
            </div>
            <div>
              <dt>Submitted</dt>
              <dd>{new Date(application.createdAt).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{application.status.charAt(0) + application.status.slice(1).toLowerCase()}</dd>
            </div>
            <div>
              <dt>Remark</dt>
              <dd>{application.decisionNote ?? "—"}</dd>
            </div>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ApproveDialog({
  application,
  partners,
  onCancel,
  onConfirm,
  isPending,
}: {
  application: PartnershipApplication | undefined;
  partners: Partner[];
  onCancel: () => void;
  onConfirm: (input: {
    commissionBps: number;
    frequency: PayoutFrequency;
    partnerId?: string;
    createNewPartner: boolean;
  }) => void;
  isPending: boolean;
}) {
  const [commissionPct, setCommissionPct] = useState(DEFAULT_COMMISSION_PCT);
  const [frequency, setFrequency] = useState<PayoutFrequency>("MONTHLY");
  const [partnerChoice, setPartnerChoice] = useState<"new" | "existing">("new");
  const [partnerId, setPartnerId] = useState("");

  const isPartnerApplication = application?.applicantType === "PARTNER_ORGANISATION";
  const canSubmit = !isPartnerApplication || partnerChoice === "new" || partnerId.trim().length > 0;

  return (
    <Dialog
      open={Boolean(application)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Approve application</DialogTitle>
        </DialogHeader>
        <p className="feature-note">
          {application?.fullName}
          {application?.organisationName ? ` · ${application.organisationName}` : ""} ·{" "}
          {application ? APPLICANT_TYPE_LABEL[application.applicantType] : ""}
        </p>

        <div className="admin-field-row">
          <label className="builder-field">
            Commission (%)
            <NumericInput
              value={commissionPct}
              min={0}
              max={100}
              onChange={(value) => {
                setCommissionPct(value ?? DEFAULT_COMMISSION_PCT);
              }}
            />
          </label>
          <label className="builder-field">
            Payout frequency
            <select
              className="builder-select"
              value={frequency}
              onChange={(event) => {
                setFrequency(event.target.value as PayoutFrequency);
              }}
            >
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </label>
        </div>

        {isPartnerApplication && (
          <div className="cert-radio-group" role="radiogroup" aria-label="Partner organisation">
            <label className="cert-radio">
              <input
                type="radio"
                name="partnerChoice"
                aria-label="Create a new partner"
                checked={partnerChoice === "new"}
                onChange={() => {
                  setPartnerChoice("new");
                }}
              />
              <span>
                <strong>Create a new partner</strong>
                <p>
                  Registers &ldquo;{application.organisationName}&rdquo; as a new partner
                  organisation.
                </p>
              </span>
            </label>
            <label className="cert-radio">
              <input
                type="radio"
                name="partnerChoice"
                aria-label="Link to an existing partner"
                checked={partnerChoice === "existing"}
                onChange={() => {
                  setPartnerChoice("existing");
                }}
              />
              <span>
                <strong>Link to an existing partner</strong>
                <p>Affiliate the applicant with a partner organisation already on file.</p>
              </span>
            </label>
          </div>
        )}

        {isPartnerApplication && partnerChoice === "existing" && (
          <label className="builder-field">
            Partner organisation
            <select
              className="builder-select"
              value={partnerId}
              onChange={(event) => {
                setPartnerId(event.target.value);
              }}
            >
              <option value="">Select a partner…</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            disabled={!canSubmit || isPending}
            onClick={() => {
              onConfirm({
                commissionBps: Math.round(commissionPct * 100),
                frequency,
                createNewPartner: isPartnerApplication && partnerChoice === "new",
                partnerId:
                  isPartnerApplication && partnerChoice === "existing" ? partnerId : undefined,
              });
            }}
          >
            {isPending ? "Approving…" : "Approve"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({
  application,
  onCancel,
  onConfirm,
  isPending,
}: {
  application: PartnershipApplication | undefined;
  onCancel: () => void;
  onConfirm: (note: string) => void;
  isPending: boolean;
}) {
  const [note, setNote] = useState("");

  return (
    <Dialog
      open={Boolean(application)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject application</DialogTitle>
        </DialogHeader>
        <p className="feature-note">{application?.fullName}</p>
        <label className="builder-field">
          Reason for the applicant <span className="builder-optional">Required</span>
          <Textarea
            rows={3}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
            placeholder="Why wasn't this application approved? (sent to the applicant over WhatsApp)"
          />
        </label>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!note.trim() || isPending}
            onClick={() => {
              onConfirm(note.trim());
              setNote("");
            }}
          >
            {isPending ? "Rejecting…" : "Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminApplicationsTable({ partners }: { partners: Partner[] }) {
  const [status, setStatus] = useState<PartnershipApplicationStatus>("PENDING");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const { data, isFetching } = useAdminApplications({ status, search: search || undefined });
  const approve = useApproveApplication();
  const reject = useRejectApplication();
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const applications = data ?? [];
  const approving = applications.find((application) => application.id === approvingId);
  const rejecting = applications.find((application) => application.id === rejectingId);
  const viewing = applications.find((application) => application.id === viewingId);

  return (
    <div className="admin-panel">
      <div className="approval-filter-tabs" role="tablist" aria-label="Filter by status">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            className={status === tab.value ? "is-active" : undefined}
            onClick={() => {
              setStatus(tab.value);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-search-field">
        <label className="builder-field">
          Search by name or organisation
          <div className="admin-field-row">
            <input
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") setSearch(searchInput.trim());
              }}
              placeholder="e.g. Green Belt Cooperative"
            />
            <Button
              variant="outline"
              onClick={() => {
                setSearch(searchInput.trim());
              }}
            >
              Search
            </Button>
          </div>
        </label>
      </div>

      {applications.length === 0 ? (
        <div className="approval-empty-state">
          <CheckCircle2 size={32} />
          <strong>
            {search
              ? "No matching applications"
              : `No ${(TABS.find((tab) => tab.value === status)?.label ?? "").toLowerCase()} applications`}
          </strong>
          <p className="feature-note">
            {search
              ? "Try a different name, or clear the search."
              : 'Applications from the public "Partner with us" form will appear here.'}
          </p>
        </div>
      ) : (
        <div className="admin-table-wrap" aria-busy={isFetching}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Type</th>
                <th>Contact</th>
                <th>Time commitment</th>
                <th>Submitted</th>
                <th>Remark</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id}>
                  <td>
                    {application.fullName}
                    {application.organisationName ? ` · ${application.organisationName}` : ""}
                  </td>
                  <td>{APPLICANT_TYPE_LABEL[application.applicantType]}</td>
                  <td>{application.email ?? application.phone ?? "—"}</td>
                  <td>{application.timeCommitment.replaceAll("_", " ").toLowerCase()}</td>
                  <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                  <td>{application.decisionNote ?? "—"}</td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="admin-row-menu-trigger"
                          aria-label={`More actions for ${application.fullName}`}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() => {
                            setViewingId(application.id);
                          }}
                        >
                          <Eye size={14} /> View
                        </DropdownMenuItem>
                        {status === "PENDING" && (
                          <>
                            <DropdownMenuItem
                              onSelect={() => {
                                setApprovingId(application.id);
                              }}
                            >
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                setRejectingId(application.id);
                              }}
                            >
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ApplicationDetailsDialog
        application={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
      <ApproveDialog
        application={approving}
        partners={partners}
        isPending={approve.isPending}
        onCancel={() => {
          setApprovingId(null);
        }}
        onConfirm={(input) => {
          if (approvingId) {
            approve.mutate(
              { id: approvingId, ...input },
              {
                onSuccess: () => {
                  setApprovingId(null);
                },
              },
            );
          }
        }}
      />
      <RejectDialog
        application={rejecting}
        isPending={reject.isPending}
        onCancel={() => {
          setRejectingId(null);
        }}
        onConfirm={(note) => {
          if (rejectingId) {
            reject.mutate(
              { id: rejectingId, note },
              {
                onSuccess: () => {
                  setRejectingId(null);
                },
              },
            );
          }
        }}
      />
    </div>
  );
}
