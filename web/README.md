## Ad Creative Optimizer

Production-ready Next.js agent that ingests Meta Ads or Google Ads creative performance, analyses winners vs. laggards with Gemini, and returns three optimized copy variants.

### 1. Prerequisites

- Node.js 18+
- A Google Generative Language (Gemini) API key – [get one for free](https://ai.google.dev/gemini-api/docs/api-key)
- Optional Meta Ads Marketing API access token and ad account id – [docs](https://developers.facebook.com/docs/marketing-apis/)
- Optional Google Ads OAuth access token + developer token – [docs](https://developers.google.com/google-ads/api/docs/start)

### 2. Install dependencies

```bash
npm install
```

### 3. Environment variables

Create `.env.local` with any permanent tokens:

```bash
GEMINI_API_KEY=your_gemini_key
FB_ACCESS_TOKEN=optional_meta_access_token
FB_AD_ACCOUNT_ID=1234567890
GOOGLE_ADS_ACCESS_TOKEN=ya29...
GOOGLE_ADS_DEVELOPER_TOKEN=dev-token
GOOGLE_ADS_CUSTOMER_ID=123-456-7890
GOOGLE_ADS_LOGIN_CUSTOMER_ID=optional-mcc-id
```

You may also inject tokens dynamically via the UI if you prefer not to store them.

### 4. Run locally

```bash
npm run dev
```

Visit http://localhost:3000 to pull data, run analysis, and export copy.

### 5. Production build

```bash
npm run build
npm run start
```

### 6. Data ingestion options

1. **Facebook Ads API** – requires `access_token` (system user or user token with ads_read) and the numeric ad account id (without the `act_` prefix). Uses `ads` endpoint with `insights` for metrics.
2. **Google Ads API** – requires OAuth access token, developer token, customer id, optional login customer id (MCC). Uses GAQL search stream to pull responsive ad metrics.
3. **Manual JSON** – paste an array of creatives matching the schema in `src/lib/types.ts`.
4. **Sample data** – one-click demo dataset to validate end-to-end flow.

### 7. n8n workflow

Import `../automations/n8n-ad-creative-optimizer.json` into n8n. The flow:

1. Schedules a daily pull from Meta Ads and Google Ads.
2. Normalizes metrics.
3. Calls the app webhook (POST `/api/analyze`) with the combined payload.
4. Sends a Slack summary with the three optimized variations.

Adjust credentials in n8n credentials manager and update the webhook URL to your deployed instance.

### 8. Deployment

The project is Vercel-ready. Build locally (`npm run build`), then deploy:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-b728af8a
```

After DNS propagation, verify:

```bash
curl https://agentic-b728af8a.vercel.app
```

### 9. Useful resources

- [Gemini API quickstart](https://ai.google.dev/gemini-api/docs/quickstart)
- [Meta Ads insights reference](https://developers.facebook.com/docs/marketing-api/reference/adgroup/insights)
- [Google Ads GAQL reference](https://developers.google.com/google-ads/api/fields/v16/overview)
- [n8n HTTP Request node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httpRequest)
