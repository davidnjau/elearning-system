import { useState } from "react";
import { Check, Clock3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSampleLearner } from "@/components/sample-learner";

export function ApprovalRequests() {
  const { approvalRequests, resolveApproval } = useSampleLearner();
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const rejecting = approvalRequests.find((request) => request.id === rejectId);

  return (
    <div className="approval-panel">
      <p>Sample learner requests share the same temporary state as the course player.</p>
      <div className="approval-list">
        {approvalRequests.map((request) => (
          <article className="approval-request" key={request.id}>
            <div className="approval-request-heading">
              <strong>{request.learnerName}</strong>
              <span className={`approval-status approval-status-${request.status}`}>
                {request.status}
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
            </dl>
            <small>
              <Clock3 size={13} /> {request.requestedAt}
            </small>
            {request.note && <p className="approval-note">Rejection note: {request.note}</p>}
            {request.status === "pending" && (
              <div className="approval-actions">
                <Button size="sm" onClick={() => resolveApproval(request.id, "approved")}>
                  <Check size={14} /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRejectId(request.id);
                    setNote("");
                  }}
                >
                  <X size={14} /> Reject
                </Button>
              </div>
            )}
          </article>
        ))}
      </div>
      <Dialog
        open={Boolean(rejecting)}
        onOpenChange={(open) => {
          if (!open) setRejectId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject approval request</DialogTitle>
            <DialogDescription>
              {rejecting?.learnerName} · {rejecting?.itemTitle}. You can add an optional note for
              the learner.
            </DialogDescription>
          </DialogHeader>
          <label className="builder-field">
            Note to learner <span className="builder-optional">Optional</span>
            <Textarea
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What should the learner review before trying again?"
            />
          </label>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (rejectId) resolveApproval(rejectId, "rejected", note);
                setRejectId(null);
              }}
            >
              Reject request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
