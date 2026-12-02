import { PageHero } from "@/components/layout/page-hero";
import { legalUpdated } from "@/data/site";

export function LegalDocument({
  title,
  intro,
  pathLabel,
  sections,
}: {
  title: string;
  intro: string;
  pathLabel: string;
  sections: readonly { heading: string; body: string }[];
}) {
  return (
    <>
      <PageHero
        title={title}
        intro={intro}
        crumbs={[{ label: pathLabel }]}
      />
      <article className="section">
        <div className="container-wide prose-body">
          <p className="text-sm">Last updated {legalUpdated}</p>
          {sections.map((section) => (
            <section key={section.heading} aria-labelledby={`legal-${section.heading}`}>
              <h2 id={`legal-${section.heading}`}>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
