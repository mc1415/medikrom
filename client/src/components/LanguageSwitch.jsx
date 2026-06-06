export default function LanguageSwitch({ language, setLanguage, labels }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
      <button
        type="button"
        onClick={() => setLanguage("km")}
        aria-pressed={language === "km"}
        className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
          language === "km" ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        {labels.languageKhmer}
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={language === "en"}
        className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
          language === "en" ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        {labels.languageEnglish}
      </button>
    </div>
  );
}
