import type { CertificateRequestSummary, UnlockRequestSummary } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Textarea,
} from "@centop/ui";
import { Check, CheckCircle2, Clock3, X } from "lucide-react";
import { useState } from "react";

import {
  useApprovalsInbox,
  useBulkApproveCertificate,
  useBulkApproveUnlock,
  useDecideCertificateRequest,
  useDecideUnlockRequest,
} from "../hooks/use-approvals.js";

function RejectDialog({
  open,
  title,
  description,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: (note: string) => void;
}) {
  const [note, setNote] = useState("");

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <label className="builder-field">
          Note to learner <span className="builder-optional">Optional</span>
          <Textarea
            rows={3}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
            placeholder="What should the learner review before trying again?"
          />
        </label>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm(note);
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

function UnlockRequestCard({
  request,
  onApprove,
  onReject,
}: {
  request: UnlockRequestSummary;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="approval-request">
      <div className="approval-request-heading">
        <strong>{request.learnerName}</strong>
        <span className={`approval-status approval-status-${request.status.toLowerCase()}`}>
          {request.status.toLowerCase()}
        </span>
      </div>
      <dl>
        <div>
          <dt>Course</dt>
          <dd>{request.courseTitle}</dd>
        </div>
        <div>
          <dt>Locked item</dt>
          <dd>{request.itemTitle}</dd>
        </div>
        {request.learnerMessage && (
          <div>
            <dt>Learner&apos;s message</dt>
            <dd>{request.learnerMessage}</dd>
          </div>
        )}
      </dl>
      <small>
        <Clock3 size={13} /> {new Date(request.createdAt).toLocaleString()}
      </small>
      {request.decisionNote && <p className="approval-note">Note: {request.decisionNote}</p>}
      {request.status === "PENDING" && (
        <div className="approval-actions">
          <Button size="sm" onClick={onApprove}>
            <Check size={14} /> Approve
          </Button>
          <Button size="sm" variant="outline" onClick={onReject}>
            <X size={14} /> Reject
          </Button>
        </div>
      )}
    </article>
  );
}

function CertificateRequestCard({
  request,
  onApprove,
  onReject,
}: {
  request: CertificateRequestSummary;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="approval-request">
      <div className="approval-request-heading">
        <strong>{request.learnerName}</strong>
        <span className={`approval-status approval-status-${request.status.toLowerCase()}`}>
          {request.status.toLowerCase()}
        </span>
      </div>
      <dl>
        <div>
          <dt>Course</dt>
          <dd>{request.courseTitle}</dd>
        </div>
        <div>
          <dt>Completed</dt>
          <dd>{new Date(request.snapshot.completedAt).toLocaleDateString()}</dd>
        </div>
        {request.snapshot.quizScores.map((score) => (
          <div key={score.quizTitle}>
            <dt>{score.quizTitle}</dt>
            <dd>{score.bestScorePct}%</dd>
          </div>
        ))}
      </dl>
      <small>
        <Clock3 size={13} /> {new Date(request.requestedAt).toLocaleString()}
      </small>
      {request.decisionNote && <p className="approval-note">Note: {request.decisionNote}</p>}
      {request.status === "PENDING" && (
        <div className="approval-actions">
          <Button size="sm" onClick={onApprove}>
            <Check size={14} /> Approve
          </Button>
          <Button size="sm" variant="outline" onClick={onReject}>
            <X size={14} /> Reject
          </Button>
        </div>
      )}
    </article>
  );
}

type ApprovalsFilter = "all" | "certificate" | "instructor_approval";

export function ApprovalsTab() {
  const { data } = useApprovalsInbox();
  const decideUnlock = useDecideUnlockRequest();
  const decideCertificate = useDecideCertificateRequest();
  const bulkApproveUnlock = useBulkApproveUnlock();
  const bulkApproveCertificate = useBulkApproveCertificate();
  const [rejectingUnlockId, setRejectingUnlockId] = useState<string | null>(null);
  const [rejectingCertificateId, setRejectingCertificateId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ApprovalsFilter>("all");

  const rejectingUnlock = data.unlockRequests.find((request) => request.id === rejectingUnlockId);
  const rejectingCertificate = data.certificateRequests.find(
    (request) => request.id === rejectingCertificateId,
  );

  const totalPending = data.unlockPendingCount + data.certificatePendingCount;
  const showUnlock = filter === "all" || filter === "instructor_approval";
  const showCertificate = filter === "all" || filter === "certificate";

  return (
    <div className="approval-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Learner requests</span>
          <h2>{totalPending} pending.</h2>
        </div>
      </div>

      <div className="approval-filter-tabs" role="tablist" aria-label="Filter requests">
        {(
          [
            { value: "all", label: "All" },
            { value: "certificate", label: "Certificate" },
            { value: "instructor_approval", label: "Instructor approval" },
          ] satisfies { value: ApprovalsFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            className={filter === tab.value ? "is-active" : undefined}
            onClick={() => {
              setFilter(tab.value);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {showUnlock && (
        <>
          <div className="dashboard-section-title" style={{ marginTop: 24 }}>
            <div>
              <span className="eyebrow">Instructor approval</span>
              <h3>{data.unlockPendingCount} pending</h3>
            </div>
            {data.unlockPendingCount > 1 && (
              <Button
                variant="outline"
                size="sm"
                disabled={bulkApproveUnlock.isPending}
                onClick={() => {
                  bulkApproveUnlock.mutate(
                    data.unlockRequests.filter((r) => r.status === "PENDING").map((r) => r.id),
                  );
                }}
              >
                Approve all {data.unlockPendingCount}
              </Button>
            )}
          </div>
          {data.unlockRequests.length === 0 ? (
            <p className="feature-note">No unlock requests yet.</p>
          ) : (
            <div className="approval-list">
              {data.unlockRequests.map((request) => (
                <UnlockRequestCard
                  key={request.id}
                  request={request}
                  onApprove={() => {
                    decideUnlock.mutate({ id: request.id, decision: "approve" });
                  }}
                  onReject={() => {
                    setRejectingUnlockId(request.id);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {showCertificate && (
        <>
          <div className="dashboard-section-title" style={{ marginTop: 32 }}>
            <div>
              <span className="eyebrow">Certificate</span>
              <h3>{data.certificatePendingCount} pending</h3>
            </div>
            {data.certificatePendingCount > 1 && (
              <Button
                variant="outline"
                size="sm"
                disabled={bulkApproveCertificate.isPending}
                onClick={() => {
                  bulkApproveCertificate.mutate(
                    data.certificateRequests.filter((r) => r.status === "PENDING").map((r) => r.id),
                  );
                }}
              >
                Approve all {data.certificatePendingCount}
              </Button>
            )}
          </div>
          {data.certificateRequests.length === 0 ? (
            <p className="feature-note">No certificate requests yet.</p>
          ) : (
            <div className="approval-list">
              {data.certificateRequests.map((request) => (
                <CertificateRequestCard
                  key={request.id}
                  request={request}
                  onApprove={() => {
                    decideCertificate.mutate({ id: request.id, decision: "approve" });
                  }}
                  onReject={() => {
                    setRejectingCertificateId(request.id);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {totalPending === 0 &&
        data.unlockRequests.length === 0 &&
        data.certificateRequests.length === 0 && (
          <div className="approval-empty-state">
            <CheckCircle2 size={32} />
            <strong>No requests to review</strong>
            <p className="feature-note">
              Certificate and instructor approval requests will appear here when learners submit
              them.
            </p>
          </div>
        )}

      <RejectDialog
        open={Boolean(rejectingUnlock)}
        title="Reject unlock request"
        description={`${rejectingUnlock?.learnerName ?? ""} · ${rejectingUnlock?.itemTitle ?? ""}`}
        onCancel={() => {
          setRejectingUnlockId(null);
        }}
        onConfirm={(note) => {
          if (rejectingUnlockId) {
            decideUnlock.mutate({ id: rejectingUnlockId, decision: "reject", note });
          }
          setRejectingUnlockId(null);
        }}
      />
      <RejectDialog
        open={Boolean(rejectingCertificate)}
        title="Reject certificate request"
        description={`${rejectingCertificate?.learnerName ?? ""} · ${rejectingCertificate?.courseTitle ?? ""}`}
        onCancel={() => {
          setRejectingCertificateId(null);
        }}
        onConfirm={(note) => {
          if (rejectingCertificateId) {
            decideCertificate.mutate({ id: rejectingCertificateId, decision: "reject", note });
          }
          setRejectingCertificateId(null);
        }}
      />
    </div>
  );
}
