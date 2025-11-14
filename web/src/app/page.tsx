"use client";

import { useCallback, useMemo, useState } from "react";

import { CreativeTable } from "@/components/CreativeTable";
import { OptimizationPanel } from "@/components/OptimizationPanel";
import type {
  AnalyzeResponsePayload,
  CreativePerformance,
} from "@/lib/types";

type SourceOption = "facebook" | "google" | "manual" | "sample";

const DEFAULT_OBJECTIVE =
  "Increase purchase conversions for AquaBurst sparkling water while holding CPA below $4.";

export default function Home() {
  const [source, setSource] = useState<SourceOption>("sample");
  const [creatives, setCreatives] = useState<CreativePerformance[]>([]);
  const [rawManualJson, setRawManualJson] = useState("");
  const [objective, setObjective] = useState(DEFAULT_OBJECTIVE);
  const [tone, setTone] = useState(
    "Energetic, benefit-forward, consumer-friendly.",
  );
  const [targetAudience, setTargetAudience] = useState(
    "Health-conscious urban millennials who value premium hydration.",
  );
  const [geminiApiKey, setGeminiApiKey] = useState("");

  const [facebookFields, setFacebookFields] = useState({
    accessToken: "",
    adAccountId: "",
    datePreset: "last_14d",
    limit: 25,
  });
  const [googleFields, setGoogleFields] = useState({
    accessToken: "",
    developerToken: "",
    customerId: "",
    loginCustomerId: "",
    startDate: "",
    endDate: "",
    limit: 25,
  });

  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResponsePayload | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const highlightedWinners = useMemo(
    () =>
      new Set(
        (analysis?.winners ?? []).map((creative) => creative.creativeId),
      ),
    [analysis?.winners],
  );
  const highlightedUnderperformers = useMemo(
    () =>
      new Set(
        (analysis?.underperformers ?? []).map(
          (creative) => creative.creativeId,
        ),
      ),
    [analysis?.underperformers],
  );

  const parseManualCreatives = useCallback((): CreativePerformance[] => {
    if (!rawManualJson.trim()) return [];
    try {
      const parsed = JSON.parse(rawManualJson);
      if (Array.isArray(parsed)) {
        return parsed as CreativePerformance[];
      }
      if (Array.isArray(parsed.creatives)) {
        return parsed.creatives as CreativePerformance[];
      }
      throw new Error(
        "JSON must be an array of creatives or an object with a `creatives` array.",
      );
    } catch (error) {
      throw new Error(
        `Manual JSON invalid: ${(error as Error).message}. Provide valid JSON.`,
      );
    }
  }, [rawManualJson]);

  const handleFetch = useCallback(async () => {
    try {
      setIsFetching(true);
      setFetchError(null);
      setAnalysis(null);

      if (source === "manual") {
        const manualCreatives = parseManualCreatives();
        setCreatives(manualCreatives);
        return;
      }

      if (source === "sample") {
        const response = await fetch("/api/fetch-metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source: "manual", useSampleData: true }),
        });
        if (!response.ok) {
          throw new Error(await response.text());
        }
        const json = (await response.json()) as {
          creatives: CreativePerformance[];
        };
        setCreatives(json.creatives);
        return;
      }

      if (source === "facebook") {
        const response = await fetch("/api/fetch-metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "facebook",
            ...facebookFields,
          }),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text);
        }
        const json = (await response.json()) as {
          creatives: CreativePerformance[];
        };
        setCreatives(json.creatives);
        return;
      }

      if (source === "google") {
        const response = await fetch("/api/fetch-metrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "google",
            accessToken: googleFields.accessToken,
            developerToken: googleFields.developerToken,
            customerId: googleFields.customerId,
            loginCustomerId: googleFields.loginCustomerId || undefined,
            limit: googleFields.limit,
            dateRange:
              googleFields.startDate && googleFields.endDate
                ? {
                    startDate: googleFields.startDate,
                    endDate: googleFields.endDate,
                  }
                : undefined,
          }),
        });
        if (!response.ok) {
          throw new Error(await response.text());
        }
        const json = (await response.json()) as {
          creatives: CreativePerformance[];
        };
        setCreatives(json.creatives);
        return;
      }
    } catch (error) {
      const value = (error as Error).message ?? "Unable to fetch data.";
      setFetchError(value);
    } finally {
      setIsFetching(false);
    }
  }, [
    facebookFields,
    googleFields,
    parseManualCreatives,
    source,
  ]);

  const handleAnalyze = useCallback(async () => {
    if (creatives.length === 0) {
      setAnalysisError("No creatives available. Fetch data first.");
      return;
    }
    try {
      setIsAnalyzing(true);
      setAnalysisError(null);
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          creatives,
          objective,
          tone,
          targetAudience,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }
      const json = (await response.json()) as AnalyzeResponsePayload;
      setAnalysis(json);
    } catch (error) {
      setAnalysisError((error as Error).message);
    } finally {
      setIsAnalyzing(false);
    }
  }, [creatives, geminiApiKey, objective, targetAudience, tone]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-neutral-900 to-slate-900 text-neutral-50">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-16 pt-12">
        <header className="space-y-4">
          <span className="rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Agentic Creative Optimizer
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            AI Ad Creative Optimizer
          </h1>
          <p className="max-w-3xl text-base text-neutral-300 sm:text-lg">
            Pull performance data from Meta Ads or Google Ads, identify winning
            and lagging creatives, and instantly ship three high-converting ad
            variants powered by Gemini. Built for growth teams chasing
            profitable scale.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-lg backdrop-blur">
              <header className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">1. Connect data</h2>
                  <p className="text-sm text-neutral-300">
                    Choose how you want to ingest performance metrics.
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSource("facebook")}
                    className={`rounded-full px-3 py-2 transition ${
                      source === "facebook"
                        ? "bg-emerald-400 text-neutral-900"
                        : "bg-white/5 text-neutral-200 hover:bg-white/15"
                    }`}
                  >
                    Facebook Ads
                  </button>
                  <button
                    type="button"
                    onClick={() => setSource("google")}
                    className={`rounded-full px-3 py-2 transition ${
                      source === "google"
                        ? "bg-emerald-400 text-neutral-900"
                        : "bg-white/5 text-neutral-200 hover:bg-white/15"
                    }`}
                  >
                    Google Ads
                  </button>
                  <button
                    type="button"
                    onClick={() => setSource("manual")}
                    className={`rounded-full px-3 py-2 transition ${
                      source === "manual"
                        ? "bg-emerald-400 text-neutral-900"
                        : "bg-white/5 text-neutral-200 hover:bg-white/15"
                    }`}
                  >
                    Manual JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => setSource("sample")}
                    className={`rounded-full px-3 py-2 transition ${
                      source === "sample"
                        ? "bg-emerald-400 text-neutral-900"
                        : "bg-white/5 text-neutral-200 hover:bg-white/15"
                    }`}
                  >
                    Sample Data
                  </button>
                </div>
              </header>

              {source === "facebook" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-sm">
                    Access Token
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={facebookFields.accessToken}
                      onChange={(event) =>
                        setFacebookFields((prev) => ({
                          ...prev,
                          accessToken: event.target.value,
                        }))
                      }
                      placeholder="EAABsbCS1..."
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Ad Account ID
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={facebookFields.adAccountId}
                      onChange={(event) =>
                        setFacebookFields((prev) => ({
                          ...prev,
                          adAccountId: event.target.value,
                        }))
                      }
                      placeholder="1234567890"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Date Preset
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={facebookFields.datePreset}
                      onChange={(event) =>
                        setFacebookFields((prev) => ({
                          ...prev,
                          datePreset: event.target.value,
                        }))
                      }
                      placeholder="last_14d"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Limit
                    <input
                      type="number"
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={facebookFields.limit}
                      onChange={(event) =>
                        setFacebookFields((prev) => ({
                          ...prev,
                          limit: Number(event.target.value),
                        }))
                      }
                      min={1}
                      max={100}
                    />
                  </label>
                </div>
              ) : null}

              {source === "google" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-sm">
                    OAuth Access Token
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.accessToken}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          accessToken: event.target.value,
                        }))
                      }
                      placeholder="ya29.a0..."
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Developer Token
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.developerToken}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          developerToken: event.target.value,
                        }))
                      }
                      placeholder="nNNNN..."
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Customer ID
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.customerId}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          customerId: event.target.value,
                        }))
                      }
                      placeholder="123-456-7890"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Login Customer ID (MCC optional)
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.loginCustomerId}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          loginCustomerId: event.target.value,
                        }))
                      }
                      placeholder="987-654-3210"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Start Date (YYYY-MM-DD)
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.startDate}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          startDate: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    End Date (YYYY-MM-DD)
                    <input
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.endDate}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          endDate: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    Limit
                    <input
                      type="number"
                      className="rounded-xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      value={googleFields.limit}
                      onChange={(event) =>
                        setGoogleFields((prev) => ({
                          ...prev,
                          limit: Number(event.target.value),
                        }))
                      }
                      min={1}
                      max={100}
                    />
                  </label>
                </div>
              ) : null}

              {source === "manual" ? (
                <div className="space-y-2">
                  <label className="text-sm">
                    Creative JSON payload
                    <textarea
                      className="mt-2 h-48 w-full rounded-2xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                      placeholder='[{"platform":"facebook","creativeId":"123","headline":"Your headline","metrics":{"impressions":1000,"clicks":50,"spend":25}}]'
                      value={rawManualJson}
                      onChange={(event) => setRawManualJson(event.target.value)}
                    />
                  </label>
                  <p className="text-xs text-neutral-400">
                    Paste exported metrics from n8n, a spreadsheet, or any JSON
                    array with the Ad Creative Optimizer schema.
                  </p>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleFetch}
                  disabled={isFetching}
                  className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isFetching ? "Fetching…" : "Pull performance data"}
                </button>
                {fetchError ? (
                  <p className="text-xs text-red-300/90">{fetchError}</p>
                ) : (
                  <p className="text-xs text-neutral-400">
                    Data never leaves your browser unless you trigger an API
                    request.
                  </p>
                )}
              </div>
            </section>

            <CreativeTable
              creatives={creatives}
              highlightedIds={highlightedWinners}
              title="Performance snapshot"
              emptyState="Use the controls above to ingest performance data."
            />

            {analysis?.underperformers?.length ? (
              <CreativeTable
                creatives={analysis.underperformers}
                highlightedIds={highlightedUnderperformers}
                title="Underperformers"
                emptyState="Run analysis to highlight opportunities."
              />
            ) : null}
          </div>

          <div className="flex flex-col gap-6">
            <section className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-lg backdrop-blur">
              <header className="mb-5">
                <h2 className="text-lg font-semibold">
                  2. Configure optimization
                </h2>
                <p className="text-sm text-neutral-300">
                  Tailor the analysis prompt to your growth strategy.
                </p>
              </header>
              <div className="space-y-4">
                <label className="flex flex-col gap-2 text-sm">
                  Campaign Objective
                  <textarea
                    className="rounded-2xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                    value={objective}
                    onChange={(event) => setObjective(event.target.value)}
                    rows={3}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Desired Tone
                  <input
                    className="rounded-2xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                    value={tone}
                    onChange={(event) => setTone(event.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Target Audience
                  <input
                    className="rounded-2xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                    value={targetAudience}
                    onChange={(event) =>
                      setTargetAudience(event.target.value)
                    }
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  Gemini API Key
                  <input
                    className="rounded-2xl border border-white/15 bg-neutral-900/60 px-3 py-2 text-sm text-neutral-50 placeholder:text-neutral-500 focus:border-emerald-400 focus:outline-none"
                    value={geminiApiKey}
                    onChange={(event) => setGeminiApiKey(event.target.value)}
                    placeholder="AIza..."
                  />
                  <span className="text-xs text-neutral-400">
                    Optional. If omitted, the server-side GEMINI_API_KEY env var
                    will be used.
                  </span>
                </label>
              </div>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isAnalyzing ? "Generating…" : "Generate optimized copy"}
              </button>
              {analysisError ? (
                <p className="mt-2 text-xs text-red-200">{analysisError}</p>
              ) : null}
            </section>

            <OptimizationPanel
              data={analysis}
              isLoading={isAnalyzing}
              error={analysisError}
            />

            {analysis ? (
              <section className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-neutral-300 shadow-lg backdrop-blur">
                <h3 className="mb-3 text-base font-semibold text-neutral-100">
                  Prompt used
                </h3>
                <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/40 p-4 text-xs text-neutral-200">
                  {analysis.promptUsed}
                </pre>
              </section>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
