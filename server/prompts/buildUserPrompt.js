export function buildUserPrompt({
  language = "km",
  caption = "",
  userContext = "",
  checklist = {},
  keywordScanResults = []
}) {
  if (language === "en") {
    return `Analyze this uploaded healthcare social media post for Cambodia compliance.

Caption text:
${caption || "No caption provided."}

Additional user-provided context:
${userContext || "No additional context provided."}

Backend keyword scan results:
${JSON.stringify(keywordScanResults, null, 2)}

User checklist:
- Legal facility/professional name visible: ${Boolean(checklist.legalName)}
- Official address visible: ${Boolean(checklist.officialAddress)}
- Contact number visible: ${Boolean(checklist.contactNumber)}
- Official qualification/specialty visible: ${Boolean(checklist.qualification)}
- Ministry of Health permit number visible: ${Boolean(checklist.permitNumber)}
- Disclaimer included: ${Boolean(checklist.disclaimer)}
- Consent statement included: ${Boolean(checklist.consentStatement)}

Review both the uploaded image and the caption carefully.

Return valid JSON only. Use English for all explanation fields. Keep JSON keys and enum values in English.
The first character of your response must be { and the last character must be }. Do not use markdown, code fences, headings, or prose outside the JSON.

Keep the report concise so the JSON always completes:
- detectedRegulatoryTriggers: maximum 6 strongest triggers
- detectedRegulatoryTriggers.trigger: use a short human-readable label, not a snake_case identifier
- specificViolations: maximum 6 items
- missingRequiredElements: maximum 8 items
- remediation: maximum 7 items
- Each explanation/reason should be 1 concise sentence.
- Do not repeat the same regulatory reference in long form many times.
- Always close every JSON object and array.`;
  }

  return `សូមវិភាគខ្លឹមសារផ្សព្វផ្សាយសុខាភិបាលនេះសម្រាប់ហានិភ័យអនុលោមភាពនៅកម្ពុជា។

Caption:
${caption || "មិនមាន Caption ត្រូវបានផ្ដល់។"}

បរិបទបន្ថែមពីអ្នកប្រើប្រាស់:
${userContext || "មិនមានបរិបទបន្ថែមត្រូវបានផ្ដល់។"}

លទ្ធផលស្កេនពាក្យគន្លឹះពី backend:
${JSON.stringify(keywordScanResults, null, 2)}

បញ្ជីត្រួតពិនិត្យពីអ្នកប្រើប្រាស់:
- មានឈ្មោះផ្លូវការរបស់មូលដ្ឋាន/អ្នកវិជ្ជាជីវៈ: ${Boolean(checklist.legalName)}
- មានអាសយដ្ឋានផ្លូវការ: ${Boolean(checklist.officialAddress)}
- មានលេខទំនាក់ទំនង: ${Boolean(checklist.contactNumber)}
- មានគុណវុឌ្ឍិ/ឯកទេសផ្លូវការ: ${Boolean(checklist.qualification)}
- មានលេខអនុញ្ញាតក្រសួងសុខាភិបាល: ${Boolean(checklist.permitNumber)}
- មាន disclaimer: ${Boolean(checklist.disclaimer)}
- មានសេចក្ដីបញ្ជាក់ការយល់ព្រមពីអ្នកជំងឺ: ${Boolean(checklist.consentStatement)}

សូមពិនិត្យទាំងរូបភាព និង Caption ឱ្យម៉ត់ចត់។

ត្រូវត្រឡប់ជា valid JSON ប៉ុណ្ណោះ។ ប្រើភាសាខ្មែរសម្រាប់វាលពន្យល់ទាំងអស់ ប៉ុន្តែរក្សា JSON keys និង enum values ជាភាសាអង់គ្លេសដដែល។
តួអក្សរដំបូងនៃចម្លើយត្រូវតែជា { ហើយតួអក្សរចុងក្រោយត្រូវតែជា }។ កុំប្រើ markdown, code fence, ចំណងជើង ឬអត្ថបទក្រៅ JSON។

សូមសរសេររបាយការណ៍ឱ្យខ្លី និងបញ្ចប់ JSON ឱ្យពេញលេញ:
- detectedRegulatoryTriggers: យកត្រឹម ៦ ចំណុចសំខាន់បំផុត
- detectedRegulatoryTriggers.trigger: ប្រើឈ្មោះខ្លីដែលអ្នកប្រើអាចអានបាន កុំប្រើ snake_case identifier
- specificViolations: យកត្រឹម ៦ ចំណុច
- missingRequiredElements: យកត្រឹម ៨ ចំណុច
- remediation: យកត្រឹម ៧ ចំណុច
- explanation/reason នីមួយៗគួរតែជា ១ ប្រយោគខ្លី
- កុំសរសេរ regulatoryReference ដដែលៗវែងពេក
- ត្រូវបិទ JSON object និង array ទាំងអស់ឱ្យបានត្រឹមត្រូវ។`;
}
