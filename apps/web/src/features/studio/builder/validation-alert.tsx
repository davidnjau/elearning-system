export interface ValidationIssueLike {
  itemId: string;
  message: string;
}

export function ValidationAlert({ issues }: { issues: ValidationIssueLike[] }) {
  if (issues.length === 0) return null;

  return (
    <div className="builder-rule-error" role="alert" style={{ marginBottom: 16 }}>
      <strong style={{ display: "block", marginBottom: 6 }}>
        Fix {issues.length} {issues.length === 1 ? "problem" : "problems"} before saving:
      </strong>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        {issues.map((issue, index) => (
          <li key={index}>{issue.message}</li>
        ))}
      </ul>
    </div>
  );
}
