import { MEDIKROM_SYSTEM_PROMPT_EN } from "./medikromSystemPrompt.en.js";
import { MEDIKROM_SYSTEM_PROMPT_KM } from "./medikromSystemPrompt.km.js";

export function getSystemPrompt(language = "km") {
  return language === "en" ? MEDIKROM_SYSTEM_PROMPT_EN : MEDIKROM_SYSTEM_PROMPT_KM;
}
