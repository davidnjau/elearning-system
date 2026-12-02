export function FeatureHeading({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="feature-heading">
      <h1>{title}</h1>
      <p>{copy}</p>
    </div>
  );
}
