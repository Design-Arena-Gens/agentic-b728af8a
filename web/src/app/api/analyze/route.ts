import { callGemini } from "@/lib/llm";
import type { AnalyzeRequestPayload } from "@/lib/types";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as AnalyzeRequestPayload;

    if (!payload.creatives || payload.creatives.length === 0) {
      return new Response(
        JSON.stringify({ error: "Provide at least one creative to analyze." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const result = await callGemini(payload);

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({
        error: (error as Error).message ?? "Unknown error.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
