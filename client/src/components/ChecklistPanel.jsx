const CHECKLIST_ITEMS = [
  ["legalName", "legalName"],
  ["officialAddress", "officialAddress"],
  ["contactNumber", "contactNumber"],
  ["qualification", "qualification"],
  ["permitNumber", "permitNumber"],
  ["disclaimer", "disclaimer"],
  ["consentStatement", "consentStatement"]
];

export default function ChecklistPanel({ checklist, onChange, labels }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">{labels.checklistTitle}</h2>
        <p className="text-sm text-slate-600">{labels.checklistDescription}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {CHECKLIST_ITEMS.map(([key, labelKey]) => (
          <label
            key={key}
            className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"
          >
            <input
              type="checkbox"
              checked={Boolean(checklist[key])}
              onChange={(event) => onChange(key, event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>{labels[labelKey]}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
