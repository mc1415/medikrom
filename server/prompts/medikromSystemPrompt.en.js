import { MEDIKROM_SYSTEM_PROMPT } from "./medikromSystemPrompt.js";

export const MEDIKROM_SYSTEM_PROMPT_EN = `${MEDIKROM_SYSTEM_PROMPT}

Language requirement:
- Use English for every human-readable explanation field.
- Keep all JSON keys in English.
- Keep enum values exactly as specified in English, including COMPLIANT, MODERATE_RISK, HIGH_RISK, NON_COMPLIANT, PASS, WARNING, FAIL, LOW, MEDIUM, HIGH, and CRITICAL.`;
