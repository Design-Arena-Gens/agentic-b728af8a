import type { AnalyzeResponsePayload } from "@/lib/types";

interface OptimizationPanelProps {
  data: AnalyzeResponsePayload | null;
  isLoading?: boolean;
  error?: string | null;
}

export function OptimizationPanel({
  data,
  isLoading = false,
  error,
}: OptimizationPanelProps) {
  if (isLoading) {
    return (
      <div className="rounded-3xl border border-blue-200/70 bg-blue-50/60 p-6 text-blue-700 shadow-sm">
        <p className="text-sm font-medium">Analyzing creative performance…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200/70 bg-red-50/70 p-6 text-red-700 shadow-sm">
        <p className="text-sm font-semibold">Analysis failed</p>
        <p className="mt-1 text-sm text-red-600/80">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-6 text-neutral-500 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
        <p className="text-sm">
          Run the analysis to generate insights and optimized ad copy.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-emerald-200/80 bg-emerald-50/80 p-6 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <header className="mb-3">
          <h2 className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            AI Insights
          </h2>
        </header>
        <p className="whitespace-pre-line text-sm text-emerald-900/90 dark:text-emerald-100/90">
          {data.insights}
        </p>
      </section>

      <section className="rounded-3xl border border-neutral-200 bg-white/80 p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/80">
        <header className="mb-4">
          <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Optimized Variations
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Copy the variations directly into your ad accounts. Tailor visuals
            to match the messaging.
          </p>
        </header>
        <div className="space-y-4">
          {data.suggestions.map((suggestion, index) => (
            <article
              key={`${suggestion.headline}-${index}`}
              className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 shadow-sm dark:border-neutral-800/60 dark:bg-neutral-800/40"
            >
              <header className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                <span>Concept {index + 1}</span>
              </header>
              <dl className="space-y-2 text-sm text-neutral-700 dark:text-neutral-200">
                <div>
                  <dt className="font-semibold uppercase tracking-wide text-xs text-neutral-500 dark:text-neutral-400">
                    Headline
                  </dt>
                  <dd>{suggestion.headline}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wide text-xs text-neutral-500 dark:text-neutral-400">
                    Primary Text
                  </dt>
                  <dd className="whitespace-pre-line">
                    {suggestion.primaryText}
                  </dd>
                </div>
                {suggestion.description ? (
                  <div>
                    <dt className="font-semibold uppercase tracking-wide text-xs text-neutral-500 dark:text-neutral-400">
                      Description
                    </dt>
                    <dd>{suggestion.description}</dd>
                  </div>
                ) : null}
                {suggestion.callToAction ? (
                  <div>
                    <dt className="font-semibold uppercase tracking-wide text-xs text-neutral-500 dark:text-neutral-400">
                      CTA
                    </dt>
                    <dd>{suggestion.callToAction}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="font-semibold uppercase tracking-wide text-xs text-neutral-500 dark:text-neutral-400">
                    Rationale
                  </dt>
                  <dd className="text-sm text-neutral-600 dark:text-neutral-300">
                    {suggestion.rationale}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
