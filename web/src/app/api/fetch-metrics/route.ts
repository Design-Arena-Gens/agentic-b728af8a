import { fetchFacebookCreativePerformance } from "@/lib/facebook";
import { fetchGoogleAdsCreativePerformance } from "@/lib/google";
import { SAMPLE_CREATIVES } from "@/lib/sample";
import type { CreativePerformance } from "@/lib/types";

export const runtime = "edge";

type FacebookRequest = {
  source: "facebook";
  accessToken?: string;
  adAccountId?: string;
  datePreset?: string;
  limit?: number;
};

type GoogleRequest = {
  source: "google";
  accessToken?: string;
  developerToken?: string;
  customerId?: string;
  loginCustomerId?: string;
  dateRange?: { startDate: string; endDate: string };
  limit?: number;
};

type ManualRequest = {
  source: "manual";
  creatives?: CreativePerformance[];
  useSampleData?: boolean;
};

type FetchRequest = FacebookRequest | GoogleRequest | ManualRequest;

function getRequired(value: string | undefined, label: string) {
  if (!value) {
    throw new Error(`${label} is required for this source.`);
  }
  return value;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as FetchRequest;

    if (!body?.source) {
      return new Response(
        JSON.stringify({ error: "Missing `source` in request body." }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    if (body.source === "manual") {
      const creatives =
        body.creatives && body.creatives.length > 0
          ? body.creatives
          : body.useSampleData
            ? SAMPLE_CREATIVES
            : [];
      if (creatives.length === 0) {
        throw new Error(
          "Provide `creatives` array or set `useSampleData` to true for manual source.",
        );
      }
      return new Response(JSON.stringify({ creatives }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (body.source === "facebook") {
      const creatives = await fetchFacebookCreativePerformance({
        accessToken: getRequired(
          body.accessToken ?? process.env.FB_ACCESS_TOKEN,
          "Facebook accessToken",
        ),
        adAccountId: getRequired(
          body.adAccountId ?? process.env.FB_AD_ACCOUNT_ID,
          "Facebook adAccountId",
        ),
        datePreset: body.datePreset,
        limit: body.limit,
      });
      return new Response(JSON.stringify({ creatives }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (body.source === "google") {
      const creatives = await fetchGoogleAdsCreativePerformance({
        accessToken: getRequired(
          body.accessToken ?? process.env.GOOGLE_ADS_ACCESS_TOKEN,
          "Google Ads OAuth accessToken",
        ),
        developerToken: getRequired(
          body.developerToken ?? process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
          "Google Ads developerToken",
        ),
        customerId: getRequired(
          body.customerId ?? process.env.GOOGLE_ADS_CUSTOMER_ID,
          "Google Ads customerId",
        ),
        loginCustomerId:
          body.loginCustomerId ?? process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID,
        dateRange: body.dateRange,
        limit: body.limit,
      });
      return new Response(JSON.stringify({ creatives }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    throw new Error("Unsupported source requested.");
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({
        error:
          (error as Error).message ?? "Unable to fetch creative performance.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
