const STATUS_STYLES = {
  COMPLIANT: "bg-green-100 text-green-800 border-green-200",
  MODERATE_RISK: "bg-yellow-100 text-yellow-900 border-yellow-200",
  HIGH_RISK: "bg-orange-100 text-orange-900 border-orange-200",
  NON_COMPLIANT: "bg-red-100 text-red-800 border-red-200"
};

export default function StatusBadge({ status, labels }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold shadow-sm ${STATUS_STYLES[status] || "border-slate-200 bg-slate-100 text-slate-700"}`}>
      {labels?.statusLabels?.[status] || status || labels?.unknown || "UNKNOWN"}
    </span>
  );
}
