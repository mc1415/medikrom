# MediKrom មេឌីក្រម

AI-assisted compliance screening for Cambodian healthcare social media posts.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `server/.env`.
3. Add `AWS_BEARER_TOKEN_BEDROCK` and `BEDROCK_MODEL_ID` to `server/.env`.
4. Install all workspace dependencies:
   ```bash
   npm run install:all
   ```
5. Run the app:
   ```bash
   npm run dev
   ```
6. Open the frontend at http://localhost:5173.

The default setup uses the Singapore region for Southeast Asia:

```env
AWS_REGION=ap-southeast-1
BEDROCK_MODEL_ID=apac.anthropic.claude-3-5-sonnet-20241022-v2:0
```

Use a model ID that is enabled for your Bedrock account. For Southeast Asia, the `apac.` inference profile is the right first choice for Claude 3.5 Sonnet v2.

## Notes

- The frontend sends multipart form data to `POST /api/analyze`.
- Bedrock credentials are used only by the backend.
- If you use a Bedrock API key, put it in `AWS_BEARER_TOKEN_BEDROCK`. You do not need `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` for that auth method.
- Uploaded images are processed in memory and are not stored.
- Claude is called through Amazon Bedrock Runtime, not the direct Anthropic API.

## Bedrock Diagnostics

To inspect Claude models and inference profiles visible to the configured AWS account and region:

```bash
curl http://localhost:3001/api/bedrock/models
```

To test a specific model or inference profile ID:

```bash
curl -X POST http://localhost:3001/api/bedrock/test-model \
  -H "Content-Type: application/json" \
  -d "{\"modelId\":\"apac.anthropic.claude-3-5-sonnet-20241022-v2:0\"}"
```
