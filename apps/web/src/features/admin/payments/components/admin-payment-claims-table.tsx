import type { AdminPaymentClaim } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Textarea,
} from "@centop/ui";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

import { useAdminPaymentClaims, useDecidePaymentClaim } from "../hooks/use-admin-payment-claims.js";

function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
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
  const { data } = useAdminPaymentClaims();
  const decide = useDecidePaymentClaim();
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const rejecting = data.claims.find((claim) => claim.id === rejectingId);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Manual M-Pesa payments</span>
          <h2>{data.pendingCount} awaiting review.</h2>
        </div>
      </div>

      {data.claims.length === 0 ? (
        <div className="approval-empty-state">
          <CheckCircle2 size={32} />
          <strong>No pending payments</strong>
          <p className="feature-note">
            Learner payment claims for paid courses will appear here once submitted.
          </p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Course</th>
                <th>Account number</th>
                <th>Amount</th>
                <th>M-Pesa reference</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.claims.map((claim) => (
                <tr key={claim.id}>
                  <td>{claim.learnerName}</td>
                  <td>{claim.courseTitle}</td>
                  <td>{claim.accountNumber}</td>
                  <td>{formatKsh(claim.amountKsh)}</td>
                  <td>{claim.mpesaReference ?? "—"}</td>
                  <td>{new Date(claim.submittedAt ?? claim.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className="approval-status">
                      {claim.mpesaReference ? "awaiting review" : "awaiting payment"}
                    </span>
                  </td>
                  <td>
                    <div className="approval-actions">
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
    </div>
  );
}
