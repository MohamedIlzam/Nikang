import Link from "next/link";
import { COMMUNITY_RULES, SAFETY_GUIDELINES } from "@/data/mockData";

export interface GuidelinesPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default function GuidelinesPage(_props: GuidelinesPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container dark:bg-dark-primary-container text-on-success-container dark:text-dark-on-primary-container font-body text-label-md mb-3">
          <span className="material-symbols-outlined text-[15px]">
            verified_user
          </span>
          <span>Trust & Safety · Sri Lanka</span>
        </span>
        <h1 className="font-display text-headline-lg md:text-display-lg text-light-on-surface dark:text-dark-on-surface">
          Community Guidelines & Collection Safety
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-2xl">
          Nikang works because neighbours look out for one another. Follow these
          shared principles to keep every exchange respectful, free, and safe.
        </p>
      </div>

      <section aria-labelledby="community-rules-heading" className="mb-12">
        <h2
          id="community-rules-heading"
          className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-4"
        >
          Community Guidelines
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMMUNITY_RULES.map((rule) => (
            <article
              key={rule.title}
              className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-5 flex items-start gap-3.5"
            >
              <span className="h-10 w-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  {rule.icon}
                </span>
              </span>
              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {rule.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {rule.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        id="safety"
        aria-labelledby="collection-safety-heading"
        className="scroll-mt-24 mb-10"
      >
        <h2
          id="collection-safety-heading"
          className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mb-4"
        >
          Collection Safety Checklist
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAFETY_GUIDELINES.map((item) => (
            <article
              key={item.title}
              className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant p-5 flex items-start gap-3.5"
            >
              <span className="h-10 w-10 rounded-full bg-urgent-container dark:bg-dark-secondary-container/40 text-urgent dark:text-dark-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  {item.icon}
                </span>
              </span>
              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Ready to share something helpful?
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Every free item keeps useful goods in use across Sri Lankan towns.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/"
            className="inline-flex items-center h-10 px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Browse Items
          </Link>
          <Link
            href="/give-away"
            className="inline-flex items-center h-10 px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
          >
            Give Away an Item
          </Link>
        </div>
      </div>
    </div>
  );
}
