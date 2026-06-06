const BREAKDOWN_KEYS = [
  "patientPrivacy",
  "patientDignity",
  "advertisingClaims",
  "professionalism",
  "permitAndMandatoryDisplay",
  "disclaimersAndConsent"
];

const STATE_STYLES = {
  PASS: "bg-green-100 text-green-800",
  WARNING: "bg-yellow-100 text-yellow-900",
  FAIL: "bg-red-100 text-red-800"
};

export default function RiskBreakdown({ breakdown = {}, labels }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
      <h3 className="text-base font-semibold text-slate-900">{labels.riskBreakdown}</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {BREAKDOWN_KEYS.map((key) => {
          const item = breakdown[key] || {};
          return (
            <article key={key} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-slate-900">{labels.riskLabels[key]}</h4>
                <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${STATE_STYLES[item.status] || "bg-slate-200 text-slate-700"}`}>
                  {labels.stateLabels[item.status] || item.status || labels.unknown}
                </span>
              </div>
              <p className="mt-2 break-words text-sm leading-7 text-slate-700">{item.reason || labels.noDetail}</p>
              {item.regulatoryReference ? (
                <p className="mt-2 text-xs font-medium text-slate-500">{item.regulatoryReference}</p>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
