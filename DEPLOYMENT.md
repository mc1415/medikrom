# Deploy MediKrom on Vercel

Vercel can host both the React frontend and the Bedrock API route.

The Bedrock route is implemented as a Vercel serverless function at:

```text
/api/analyze
```

AWS credentials stay server-side in Vercel environment variables. Do not create `VITE_` variables for AWS credentials.

## Steps

1. Push this repo to GitHub.
2. Create a new Vercel project from the repo.
3. Use the repo root as the Vercel root directory.
4. Vercel uses:
   ```bash
   npm run vercel:build
   ```
5. Add these Vercel environment variables:
   ```env
   AWS_REGION=us-east-1
   AWS_BEARER_TOKEN_BEDROCK=your_bedrock_api_key
   BEDROCK_MODEL_ID=global.anthropic.claude-sonnet-4-5-20250929-v1:0
   BEDROCK_MAX_TOKENS=8000
   ```
6. Deploy.

`VITE_API_BASE_URL` is not needed on Vercel. In production, the browser calls the same-origin `/api/analyze` route.

## Local Development

Local development still uses the Express backend:

```bash
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:3001
