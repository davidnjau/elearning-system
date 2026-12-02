const STEPS = [
  "Name your course and pick a category",
  "Choose a format and a price in KSh (0 = free)",
  "Add modules, then lessons inside each module",
  "Save the draft",
];

export function StudioSteps({ instructorName }: { instructorName: string }) {
  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Instructor studio</span>
          <h1>Welcome, {instructorName}.</h1>
          <p>Build a course, add modules and lessons, then publish when you&apos;re ready.</p>
        </div>
      </div>
      <ol className="studio-steps">
        {STEPS.map((step, index) => (
          <li key={step}>
            <strong>Step {index + 1}</strong>
            {step}
          </li>
        ))}
      </ol>
    </>
  );
}
