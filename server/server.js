import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import {
  BedrockClient,
  ListFoundationModelsCommand,
  ListInferenceProfilesCommand
} from "@aws-sdk/client-bedrock";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { buildUserPrompt } from "./prompts/buildUserPrompt.js";
import { getSystemPrompt } from "./prompts/index.js";
import { scanRegulatoryKeywords } from "./utils/keywordScan.js";

const PORT = process.env.PORT || 3001;
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const ANALYSIS_MAX_TOKENS = Number(process.env.BEDROCK_MAX_TOKENS || 8000);
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const app = express();
const bedrockControlClient = new BedrockClient({ region: process.env.AWS_REGION });
const bedrockRuntimeClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error("Only JPEG, PNG, and WEBP images are supported."));
      return;
    }

    cb(null, true);
  }
});

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || CLIENT_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    }
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "MediKrom API" });
});

app.get("/api/bedrock/models", async (_req, res) => {
  try {
    const [foundationModelsResponse, inferenceProfilesResponse] = await Promise.all([
      bedrockControlClient.send(new ListFoundationModelsCommand({ byProvider: "Anthropic" })),
      bedrockControlClient.send(new ListInferenceProfilesCommand({}))
    ]);

    const foundationModels = (foundationModelsResponse.modelSummaries || [])
      .filter((model) => model.modelId?.toLowerCase().includes("claude"))
      .map((model) => ({
        modelId: model.modelId,
        modelName: model.modelName,
        inferenceTypesSupported: model.inferenceTypesSupported || [],
        inputModalities: model.inputModalities || [],
        outputModalities: model.outputModalities || []
      }));

    const inferenceProfiles = (inferenceProfilesResponse.inferenceProfileSummaries || [])
      .filter((profile) => profile.inferenceProfileId?.toLowerCase().includes("claude"))
      .map((profile) => ({
        inferenceProfileId: profile.inferenceProfileId,
        inferenceProfileName: profile.inferenceProfileName,
        status: profile.status,
        type: profile.type,
        models: (profile.models || []).map((model) => model.modelArn)
      }));

    res.json({
      region: process.env.AWS_REGION,
      configuredModelId: process.env.BEDROCK_MODEL_ID,
      foundationModels,
      inferenceProfiles
    });
  } catch (error) {
    res.status(error.$metadata?.httpStatusCode || 500).json(formatBackendError(error));
  }
});

app.post("/api/bedrock/test-model", express.json(), async (req, res) => {
  try {
    const modelId = req.body?.modelId || process.env.BEDROCK_MODEL_ID;

    if (!modelId) {
      res.status(400).json({ error: "modelId is required." });
      return;
    }

    const body = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 80,
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: "Reply with exactly: OK" }]
        }
      ]
    };

    const response = await bedrockRuntimeClient.send(
      new InvokeModelCommand({
        modelId,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify(body)
      })
    );

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const output = responseBody.content?.find((item) => item.type === "text")?.text?.trim() || "";

    res.json({ ok: true, region: process.env.AWS_REGION, modelId, output });
  } catch (error) {
    res.status(error.$metadata?.httpStatusCode || 500).json(formatBackendError(error));
  }
});

app.post("/api/analyze", upload.single("image"), async (req, res) => {
  try {
    if (!process.env.BEDROCK_MODEL_ID) {
      res.status(500).json({ error: "BEDROCK_MODEL_ID is not configured." });
      return;
    }

    if (!process.env.AWS_BEARER_TOKEN_BEDROCK && !process.env.AWS_ACCESS_KEY_ID) {
      res.status(500).json({
        error: "Bedrock credentials are not configured.",
        detail: "Set AWS_BEARER_TOKEN_BEDROCK in server/.env when using an Amazon Bedrock API key."
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "An image file is required." });
      return;
    }

    const caption = req.body.caption?.trim() || "";
    const userContext = req.body.userContext?.trim() || "";
    const checklist = parseChecklist(req.body.checklist);
    const language = req.body.language === "en" ? "en" : "km";

    if (!caption) {
      res.status(400).json({ error: "Caption text is required." });
      return;
    }

    const keywordScanResults = [
      ...scanRegulatoryKeywords(caption, "caption"),
      ...scanRegulatoryKeywords(userContext, "userContext")
    ];

    const systemPrompt = getSystemPrompt(language);
    const userPrompt = buildUserPrompt({ language, caption, userContext, checklist, keywordScanResults });
    const imageBase64 = req.file.buffer.toString("base64");

    const body = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: ANALYSIS_MAX_TOKENS,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: req.file.mimetype,
                data: imageBase64
              }
            },
            {
              type: "text",
              text: userPrompt
            }
          ]
        }
      ]
    };

    const command = new InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(body)
    });

    const response = await bedrockRuntimeClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const rawOutput = responseBody.content?.find((item) => item.type === "text")?.text?.trim() || "";

    try {
      const parsedReport = parseClaudeJson(rawOutput);
      res.json(parsedReport);
    } catch (parseError) {
      try {
        const repairedReport = await repairClaudeJson({ rawOutput, language });
        res.json(repairedReport);
      } catch (repairError) {
        res.status(502).json({
          error: "Claude returned invalid JSON.",
          detail: repairError.message || parseError.message,
          rawOutput
        });
      }
    }
  } catch (error) {
    const status = error.message?.includes("File too large") ? 400 : error.$metadata?.httpStatusCode || 500;
    res.status(status >= 400 && status < 600 ? status : 500).json(formatBackendError(error));
  }
});

app.use((error, _req, res, _next) => {
  res.status(400).json({ error: error.message || "Invalid upload." });
});

app.listen(PORT, () => {
  console.log(`MediKrom API listening on http://localhost:${PORT}`);
});

function parseChecklist(rawChecklist) {
  if (!rawChecklist) {
    return {};
  }

  try {
    return JSON.parse(rawChecklist);
  } catch {
    return {};
  }
}

function parseClaudeJson(rawOutput) {
  const cleaned = String(rawOutput || "")
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const extracted = extractFirstBalancedJsonObject(cleaned);
    if (!extracted) {
      throw new Error("No complete JSON object was found in Claude output.");
    }

    return JSON.parse(extracted);
  }
}

function extractFirstBalancedJsonObject(text) {
  const start = text.indexOf("{");
  if (start === -1) {
    return null;
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) {
      continue;
    }

    if (char === "{") {
      depth += 1;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  return null;
}

async function repairClaudeJson({ rawOutput, language }) {
  const repairPrompt =
    language === "en"
      ? `Repair the following invalid JSON into one valid JSON object only. Preserve the same English JSON keys and enum values. Do not add markdown or any text outside JSON.\n\nInvalid JSON:\n${rawOutput}`
      : `សូមជួសជុល JSON ខាងក្រោមឱ្យទៅជា valid JSON object តែមួយប៉ុណ្ណោះ។ រក្សា JSON keys និង enum values ជាភាសាអង់គ្លេសដដែល។ កុំបន្ថែម markdown ឬអត្ថបទក្រៅ JSON។\n\nInvalid JSON:\n${rawOutput}`;

  const body = {
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: ANALYSIS_MAX_TOKENS,
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: repairPrompt }]
      }
    ]
  };

  const response = await bedrockRuntimeClient.send(
    new InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(body)
    })
  );

  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  const repairedOutput = responseBody.content?.find((item) => item.type === "text")?.text?.trim() || "";
  return parseClaudeJson(repairedOutput);
}

function formatBackendError(error) {
  return {
    error: "Analysis failed.",
    detail: error.message || "Analysis failed.",
    awsErrorName: error.name,
    awsStatusCode: error.$metadata?.httpStatusCode
  };
}
