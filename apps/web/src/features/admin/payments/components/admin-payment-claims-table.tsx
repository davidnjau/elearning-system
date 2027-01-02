import type { AdminPaymentClaim, PaymentClaimStatus } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Textarea,
} from "@centop/ui";
import { CheckCircle2, Eye, Search } from "lucide-react";
import { useState } from "react";

import { useAdminPaymentClaims, useDecidePaymentClaim } from "../hooks/use-admin-payment-claims.js";

function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}

function statusLabel(claim: AdminPaymentClaim): string {
  if (claim.status === "PENDING")
    return claim.mpesaReference ? "awaiting review" : "awaiting payment";
  return claim.status.toLowerCase();
}

const TABS: { value: PaymentClaimStatus; label: string }[] = [
  { value: "PENDING", label: "Waiting Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

function ClaimDetailsDialog({
  claim,
  onOpenChange,
}: {
  claim: AdminPaymentClaim | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(claim)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{claim?.learnerName}</DialogTitle>
        </DialogHeader>
        {claim && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Course</dt>
              <dd>{claim.courseTitle}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{formatKsh(claim.amountKsh)}</dd>
            </div>
            <div>
              <dt>Account number</dt>
              <dd>{claim.accountNumber}</dd>
            </div>
            <div>
              <dt>M-Pesa reference</dt>
              <dd>{claim.mpesaReference ?? "—"}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>
                {new Date(
                  claim.decidedAt ?? claim.submittedAt ?? claim.createdAt,
                ).toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{statusLabel(claim)}</dd>
            </div>
            <div>
              <dt>Remark</dt>
              <dd>{claim.decisionNote ?? "—"}</dd>
            </div>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({
  claim,
  onCancel,
  onConfirm,
}: {
  claim: AdminPaymentClaim | undefined;
  onCancel: () => void;
  onConfirm: (note: string) => void;
}) {
  const [note, setNote] = useState("");

  return (
    <Dialog
      open={Boolean(claim)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject payment claim</DialogTitle>
        </DialogHeader>
        <p className="feature-note">
          {claim?.learnerName} · {claim?.courseTitle} · {claim ? formatKsh(claim.amountKsh) : ""}
        </p>
        <label className="builder-field">
          Reason for the learner <span className="builder-optional">Required</span>
          <Textarea
            rows={3}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
            placeholder="Why wasn't this payment approved? (sent to the learner over WhatsApp)"
          />
        </label>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!note.trim()}
            onClick={() => {
              onConfirm(note.trim());
              setNote("");
            }}
          >
            Reject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminPaymentClaimsTable() {
  const [status, setStatus] = useState<PaymentClaimStatus>("PENDING");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const { data, isFetching } = useAdminPaymentClaims({ status, search: search || undefined });
  const decide = useDecidePaymentClaim();
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const rejecting = data?.claims.find((claim) => claim.id === rejectingId);
  const viewing = data?.claims.find((claim) => claim.id === viewingId);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Manual M-Pesa payments</span>
          <h2>{data?.pendingCount ?? 0} awaiting review.</h2>
        </div>
      </div>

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
          Search by M-Pesa reference
          <div className="admin-field-row">
            <input
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") setSearch(searchInput.trim());
              }}
              placeholder="e.g. QFT1ABCD23"
            />
            <Button
              variant="outline"
              onClick={() => {
                setSearch(searchInput.trim());
              }}
            >
              <Search size={14} /> Search
            </Button>
          </div>
        </label>
      </div>

      {!data || data.claims.length === 0 ? (
        <div className="approval-empty-state">
          <CheckCircle2 size={32} />
          <strong>
            {search
              ? "No matching payments"
              : `No ${(TABS.find((tab) => tab.value === status)?.label ?? "").toLowerCase()} payments`}
          </strong>
          <p className="feature-note">
            {search
              ? "Try a different reference, or clear the search."
              : "Learner payment claims for paid courses will appear here once submitted."}
          </p>
        </div>
      ) : (
        <div className="admin-table-wrap" aria-busy={isFetching}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Learner</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.claims.map((claim, index) => (
                <tr key={claim.id}>
                  <td>{index + 1}</td>
                  <td>{claim.learnerName}</td>
                  <td>{claim.courseTitle}</td>
                  <td>{formatKsh(claim.amountKsh)}</td>
                  <td>
                    <span className="approval-status">{statusLabel(claim)}</span>
                  </td>
                  <td>
                    <div className="approval-actions">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setViewingId(claim.id);
                        }}
                      >
                        <Eye size={14} /> View
                      </Button>
                      {status === "PENDING" && (
                        <>
                          <Button
                            size="sm"
                            disabled={!claim.mpesaReference || decide.isPending}
                            onClick={() => {
                              decide.mutate({ id: claim.id, decision: "approve" });
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={decide.isPending}
                            onClick={() => {
                              setRejectingId(claim.id);
                            }}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RejectDialog
        claim={rejecting}
        onCancel={() => {
          setRejectingId(null);
        }}
        onConfirm={(note) => {
          if (rejectingId) {
            decide.mutate({ id: rejectingId, decision: "reject", note });
          }
          setRejectingId(null);
        }}
      />
      <ClaimDetailsDialog
        claim={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
