/* eslint-disable @next/next/no-img-element */
"use client";

import type { CreativePerformance } from "@/lib/types";
import clsx from "clsx";

interface CreativeTableProps {
  creatives: CreativePerformance[];
  highlightedIds?: Set<string>;
  title: string;
  emptyState?: string;
}

function formatCurrency(value?: number) {
  if (value === undefined || Number.isNaN(value)) return "—";
  return `$${value.toFixed(2)}`;
}

function formatNumber(value?: number) {
  if (value === undefined || Number.isNaN(value)) return "—";
  return value.toLocaleString();
}

function formatPercent(value?: number) {
  if (value === undefined || Number.isNaN(value)) return "—";
  return `${value.toFixed(2)}%`;
}

export function CreativeTable({
  creatives,
  highlightedIds,
  title,
  emptyState,
}: CreativeTableProps) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/70">
      <header className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {title}
        </h2>
        <span className="rounded-full bg-neutral-900/5 px-3 py-1 text-xs font-medium capitalize text-neutral-600 dark:bg-neutral-100/10 dark:text-neutral-300">
          {creatives.length} creatives
        </span>
      </header>
      {creatives.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {emptyState ?? "Add creatives to view performance insights."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                <th className="py-2 pr-4">Creative</th>
                <th className="py-2 pr-4">Platform</th>
                <th className="py-2 pr-4">Impr.</th>
                <th className="py-2 pr-4">Clicks</th>
                <th className="py-2 pr-4">Spend</th>
                <th className="py-2 pr-4">Conv.</th>
                <th className="py-2 pr-4">CTR</th>
                <th className="py-2 pr-4">CPC</th>
                <th className="py-2 pr-4">ROAS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {creatives.map((creative) => {
                const highlighted =
                  highlightedIds?.has(creative.creativeId) ?? false;
                return (
                  <tr
                    key={creative.creativeId}
                    className={clsx(
                      "align-top transition hover:bg-neutral-900/5 dark:hover:bg-neutral-100/5",
                      highlighted &&
                        "bg-emerald-50/80 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100",
                    )}
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        {creative.imageUrl ? (
                          <img
                            src={creative.imageUrl}
                            alt={creative.headline ?? creative.name ?? ""}
                            className="h-12 w-12 rounded-md object-cover ring-1 ring-neutral-900/10 dark:ring-neutral-100/20"
                          />
                        ) : null}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                              {creative.headline ?? creative.name ?? "Untitled"}
                            </span>
                            <span className="text-[10px] uppercase tracking-wide text-neutral-400">
                              {creative.creativeId}
                            </span>
                          </div>
                          {creative.primaryText ? (
                            <p className="line-clamp-2 text-xs text-neutral-500 dark:text-neutral-400">
                              {creative.primaryText}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 capitalize text-neutral-600 dark:text-neutral-300">
                      {creative.platform}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatNumber(creative.metrics.impressions)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatNumber(creative.metrics.clicks)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatCurrency(creative.metrics.spend)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatNumber(creative.metrics.conversions)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatPercent(creative.metrics.ctr)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {formatCurrency(creative.metrics.cpc)}
                    </td>
                    <td className="py-3 pr-4 text-neutral-700 dark:text-neutral-200">
                      {creative.metrics.roas
                        ? creative.metrics.roas.toFixed(2)
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
