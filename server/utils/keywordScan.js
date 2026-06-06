const KEYWORDS = {
  exaggeratedClaims: {
    severity: "HIGH",
    terms: [
      "ជា​ដាច់ ១០០%",
      "ជាសះស្បើយ ១០០%",
      "ធានាជា",
      "ធានាជូន",
      "គ្មានការឈឺចាប់",
      "មិនឈឺទាល់តែសោះ",
      "ល្អជាងគេ",
      "លេខ១",
      "ដំបូងគេបង្អស់",
      "បាត់ភ្លាមៗ",
      "ឃើញផលភ្លាម",
      "100% cured",
      "100% recovered",
      "guaranteed cure",
      "guaranteed result",
      "no pain",
      "zero pain",
      "best",
      "number one",
      "first ever",
      "instant relief",
      "instant result",
      "miracle",
      "miracle result"
    ]
  },
  commercialFunnels: {
    severity: "MEDIUM",
    terms: [
      "បញ្ចុះតម្លៃ",
      "បញ្ចុះតម្លៃពិសេស",
      "ប្រូម៉ូសិន",
      "ហ្វ្រី",
      "ថែមជូនដោយឥតគិតថ្លៃ",
      "តម្លៃថោក",
      "តម្លៃសមរម្យជាងគេ",
      "កក់កន្លែងឥឡូវនេះ",
      "discount",
      "special discount",
      "promotion",
      "free",
      "complimentary",
      "cheap price",
      "most affordable",
      "book your spot now",
      "book now",
      "limited time offer",
      "special offer",
      "sale",
      "package price"
    ]
  },
  patientExploitation: {
    severity: "CRITICAL",
    terms: [
      "មុន និង ក្រោយ",
      "before & after",
      "before and after",
      "វីដេអូសាក្សី",
      "សម្តីអ្នកជំងឺពិត",
      "រូបភាពពិតរបស់អ្នកជំងឺ",
      "ឡាយផ្ទាល់",
      "live stream",
      "livestream",
      "live treatment",
      "live surgery",
      "live consultation",
      "patient testimonial",
      "patient testimonial video",
      "real patient statement",
      "real patient image",
      "patient review",
      "patient result"
    ]
  }
};

export function scanRegulatoryKeywords(text = "", source = "caption") {
  const haystack = String(text).toLocaleLowerCase();
  const matches = [];

  for (const [category, config] of Object.entries(KEYWORDS)) {
    for (const keyword of config.terms) {
      if (haystack.includes(keyword.toLocaleLowerCase())) {
        matches.push({
          category,
          keyword,
          severity: config.severity,
          source
        });
      }
    }
  }

  return matches;
}
