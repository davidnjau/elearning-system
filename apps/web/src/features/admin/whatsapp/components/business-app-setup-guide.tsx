const STEPS = [
  "On the phone holding the linked number, install the WhatsApp Business app (a separate app from regular WhatsApp) and register the number there via the usual SMS/call verification. If the number is currently linked to a regular WhatsApp account, unlink it first — a number can only be registered as one or the other.",
  "In the Business app, fill in the Business Profile: display name, category (e.g. Education), description, address, website, and email.",
  "Once the Business Profile is set up and synced, re-link WAHA to it the same way it was linked originally — scan the QR code from WAHA's session-start flow against this now-Business-type account.",
  "No changes are needed here on the CENTOP side — WAHA rides along as a linked device regardless of whether the underlying account is a regular or Business-type WhatsApp account.",
];

export function BusinessAppSetupGuide() {
  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Number setup</span>
          <h2>Link the number as a WhatsApp Business App account.</h2>
        </div>
      </div>
      <p className="feature-note">
        This removes the &ldquo;~&rdquo; prefix and &ldquo;Not a contact&rdquo; note learners see on
        the linked number, in favour of a proper Business Account profile. It's a manual, one-time
        setup on the phone itself — do this during low-traffic hours, since it briefly disrupts the
        currently-linked session.
      </p>
      <ol className="studio-steps">
        {STEPS.map((step, index) => (
          <li key={step}>
            <strong>Step {index + 1}</strong>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
