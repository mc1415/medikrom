import fs from "node:fs/promises";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import formidable from "formidable";
import { buildUserPrompt } from "../server/prompts/buildUserPrompt.js";
import { getSystemPrompt } from "../server/prompts/index.js";
import { scanRegulatoryKeywords } from "../server/utils/keywordScan.js";

export const config = {
  api: {
    bodyParser: false
  }
};

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ANALYSIS_MAX_TOKENS = Number(process.env.BEDROCK_MAX_TOKENS || 8000);
const bedrockRuntimeClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION });

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  try {
    if (!process.env.BEDROCK_MODEL_ID) {
      res.status(500).json({ error: "BEDROCK_MODEL_ID is not configured." });
      return;
    }

    if (!process.env.AWS_BEARER_TOKEN_BEDROCK && !process.env.AWS_ACCESS_KEY_ID) {
      res.status(500).json({
        error: "Bedrock credentials are not configured.",
        detail: "Set AWS_BEARER_TOKEN_BEDROCK in Vercel environment variables."
      });
      return;
    }

    const { fields, files } = await parseMultipartForm(req);
    const imageFile = firstValue(files.image);

    if (!imageFile) {
      res.status(400).json({ error: "An image file is required." });
      return;
    }

    if (!ALLOWED_MIME_TYPES.has(imageFile.mimetype)) {
      res.status(400).json({ error: "Only JPEG, PNG, and WEBP images are supported." });
      return;
    }

    const caption = stringField(fields.caption).trim();
    const userContext = stringField(fields.userContext).trim();
    const checklist = parseChecklist(stringField(fields.checklist));
    const language = stringField(fields.language) === "en" ? "en" : "km";

    if (!caption) {
      res.status(400).json({ error: "Caption text is required." });
      return;
    }

    const keywordScanResults = [
      ...scanRegulatoryKeywords(caption, "caption"),
      ...scanRegulatoryKeywords(userContext, "userContext")
    ];
    const imageBuffer = await fs.readFile(imageFile.filepath);
    const rawOutput = await invokeClaudeJsonText({
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: ANALYSIS_MAX_TOKENS,
      system: getSystemPrompt(language),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: imageFile.mimetype,
                data: imageBuffer.toString("base64")
              }
            },
            {
              type: "text",
              text: buildUserPrompt({ language, caption, userContext, checklist, keywordScanResults })
            }
          ]
        }
      ]
    });

    try {
      res.status(200).json(parseClaudeJson(rawOutput));
    } catch {
      res.status(200).json(await repairClaudeJson({ rawOutput, language }));
    }
  } catch (error) {
    const status = error.$metadata?.httpStatusCode || 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: "Analysis failed.",
      detail: error.message || "Analysis failed.",
      awsErrorName: error.name,
      awsStatusCode: error.$metadata?.httpStatusCode
    });
  }
}

function parseMultipartForm(req) {
  const form = formidable({
    maxFileSize: MAX_IMAGE_SIZE,
    multiples: false,
    keepExtensions: true
  });

  return new Promise((resolve, reject) => {
    form.parse(req, (error, fields, files) => {
      if (error) {
        reject(error);
        return;
      }

      resolve({ fields, files });
    });
  });
}

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function stringField(value) {
  const field = firstValue(value);
  return typeof field === "string" ? field : "";
}

function parseChecklist(rawChecklist) {
  try {
    return JSON.parse(rawChecklist || "{}");
  } catch {
    return {};
  }
}

async function invokeClaudeJsonText(body) {
  const response = await bedrockRuntimeClient.send(
    new InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(body)
    })
  );

  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  return responseBody.content?.find((item) => item.type === "text")?.text?.trim() || "";
}

async function repairClaudeJson({ rawOutput, language }) {
  const repairPrompt =
    language === "en"
      ? `Repair the following invalid JSON into one valid JSON object only. Preserve the same English JSON keys and enum values. Do not add markdown or any text outside JSON.\n\nInvalid JSON:\n${rawOutput}`
      : `សូមជួសជុល JSON ខាងក្រោមឱ្យទៅជា valid JSON object តែមួយប៉ុណ្ណោះ។ រក្សា JSON keys និង enum values ជាភាសាអង់គ្លេសដដែល។ កុំបន្ថែម markdown ឬអត្ថបទក្រៅ JSON។\n\nInvalid JSON:\n${rawOutput}`;

  return parseClaudeJson(
    await invokeClaudeJsonText({
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: ANALYSIS_MAX_TOKENS,
      messages: [{ role: "user", content: [{ type: "text", text: repairPrompt }] }]
    })
  );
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
  if (start === -1) return null;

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
    if (inString) continue;
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(start, index + 1);
    }
  }

  return null;
}
