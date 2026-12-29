import type { HomeContent, HowItWorksStep } from "@centop/contracts";

export function HomeContentForm({
  content,
  onChange,
}: {
  content: HomeContent;
  onChange: (content: HomeContent) => void;
}) {
  function patch(partial: Partial<HomeContent>) {
    onChange({ ...content, ...partial });
  }

  function patchStep(index: 0 | 1 | 2, partial: Partial<HowItWorksStep>) {
    const steps = [...content.howItWorksSteps] as [HowItWorksStep, HowItWorksStep, HowItWorksStep];
    steps[index] = { ...steps[index], ...partial };
    onChange({ ...content, howItWorksSteps: steps });
  }

  return (
    <>
      <section className="admin-panel">
        <h3>Hero section</h3>
        <p className="feature-note">The top banner every visitor sees first.</p>
        <label className="builder-field">
          Eyebrow label
          <input
            value={content.heroEyebrow}
            onChange={(event) => {
              patch({ heroEyebrow: event.target.value });
            }}
          />
        </label>
        <label className="builder-field" style={{ marginTop: 10 }}>
          Headline
          <input
            value={content.heroHeadline}
            onChange={(event) => {
              patch({ heroHeadline: event.target.value });
            }}
          />
        </label>
        <label className="builder-field" style={{ marginTop: 10 }}>
          Highlighted word or phrase (must appear in the headline above)
          <input
            value={content.heroHeadlineHighlight}
            onChange={(event) => {
              patch({ heroHeadlineHighlight: event.target.value });
            }}
          />
        </label>
        <label className="builder-field" style={{ marginTop: 10 }}>
          Description
          <textarea
            rows={2}
            value={content.heroDescription}
            onChange={(event) => {
              patch({ heroDescription: event.target.value });
            }}
          />
        </label>
        <div className="admin-field-row" style={{ marginTop: 10 }}>
          <label className="builder-field">
            Primary button label
            <input
              value={content.heroPrimaryCtaLabel}
              onChange={(event) => {
                patch({ heroPrimaryCtaLabel: event.target.value });
              }}
            />
          </label>
          <label className="builder-field">
            Secondary button label
            <input
              value={content.heroSecondaryCtaLabel}
              onChange={(event) => {
                patch({ heroSecondaryCtaLabel: event.target.value });
              }}
            />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <h3>Scrolling topics.</h3>
        <p className="feature-note">
          The decorative scrolling strip below the hero — one per line.
        </p>
        <label className="builder-field">
          Topics
          <textarea
            rows={6}
            value={content.tickerTopics.join("\n")}
            onChange={(event) => {
              const topics = event.target.value
                .split("\n")
                .map((line) => line.trim())
                .filter((line) => line.length > 0);
              patch({ tickerTopics: topics.length > 0 ? topics : content.tickerTopics });
            }}
          />
        </label>
      </section>

      <section className="admin-panel">
        <h3>Courses section.</h3>
        <div className="admin-field-row">
          <label className="builder-field">
            Eyebrow label
            <input
              value={content.coursesSectionEyebrow}
              onChange={(event) => {
                patch({ coursesSectionEyebrow: event.target.value });
              }}
            />
          </label>
          <label className="builder-field">
            Heading
            <input
              value={content.coursesSectionTitle}
              onChange={(event) => {
                patch({ coursesSectionTitle: event.target.value });
              }}
            />
          </label>
        </div>
      </section>

      <section className="admin-panel">
        <h3>How it works section.</h3>
        <div className="admin-field-row">
          <label className="builder-field">
            Eyebrow label
            <input
              value={content.howItWorksEyebrow}
              onChange={(event) => {
                patch({ howItWorksEyebrow: event.target.value });
              }}
            />
          </label>
          <label className="builder-field">
            Heading
            <input
              value={content.howItWorksTitle}
              onChange={(event) => {
                patch({ howItWorksTitle: event.target.value });
              }}
            />
          </label>
        </div>
        {content.howItWorksSteps.map((step, index) => (
          <div className="admin-field-row" key={index} style={{ marginTop: 10 }}>
            <label className="builder-field">
              Step {index + 1} title
              <input
                value={step.title}
                onChange={(event) => {
                  patchStep(index as 0 | 1 | 2, { title: event.target.value });
                }}
              />
            </label>
            <label className="builder-field">
              Step {index + 1} description
              <input
                value={step.copy}
                onChange={(event) => {
                  patchStep(index as 0 | 1 | 2, { copy: event.target.value });
                }}
              />
            </label>
          </div>
        ))}
      </section>

      <section className="admin-panel">
        <h3>Instructors section.</h3>
        <div className="admin-field-row">
          <label className="builder-field">
            Eyebrow label
            <input
              value={content.expertsEyebrow}
              onChange={(event) => {
                patch({ expertsEyebrow: event.target.value });
              }}
            />
          </label>
          <label className="builder-field">
            Heading
            <input
              value={content.expertsTitle}
              onChange={(event) => {
                patch({ expertsTitle: event.target.value });
              }}
            />
          </label>
        </div>
        <label className="builder-field" style={{ marginTop: 10 }}>
          Description
          <input
            value={content.expertsCopy}
            onChange={(event) => {
              patch({ expertsCopy: event.target.value });
            }}
          />
        </label>
      </section>

      <section className="admin-panel">
        <h3>Closing section.</h3>
        <label className="builder-field">
          Headline
          <input
            value={content.closingHeadline}
            onChange={(event) => {
              patch({ closingHeadline: event.target.value });
            }}
          />
        </label>
        <label className="builder-field" style={{ marginTop: 10 }}>
          Highlighted word or phrase (must appear in the headline above)
          <input
            value={content.closingHeadlineHighlight}
            onChange={(event) => {
              patch({ closingHeadlineHighlight: event.target.value });
            }}
          />
        </label>
        <div className="admin-field-row" style={{ marginTop: 10 }}>
          <label className="builder-field">
            Description
            <input
              value={content.closingCopy}
              onChange={(event) => {
                patch({ closingCopy: event.target.value });
              }}
            />
          </label>
          <label className="builder-field">
            Button label
            <input
              value={content.closingCtaLabel}
              onChange={(event) => {
                patch({ closingCtaLabel: event.target.value });
              }}
            />
          </label>
        </div>
      </section>
    </>
  );
}
