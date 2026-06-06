import { formatSourceLabel, formatTriggerLabel } from "../utils/formatTriggerLabel.js";

const SEVERITY_STYLES = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-yellow-100 text-yellow-900",
  HIGH: "bg-orange-100 text-orange-900",
  CRITICAL: "bg-red-100 text-red-800"
};

export default function RegulatoryTriggers({ triggers = [], labels }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
      <h3 className="text-base font-semibold text-slate-900">{labels.regulatoryTriggers}</h3>
      {triggers.length ? (
        <div className="mt-4 space-y-3">
          {triggers.map((trigger, index) => (
            <article key={`${trigger.trigger}-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-semibold text-slate-900">{formatTriggerLabel(trigger.trigger, labels)}</h4>
                <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${SEVERITY_STYLES[trigger.severity] || "bg-slate-200 text-slate-700"}`}>
                  {trigger.severity || labels.unknown}
                </span>
                <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                  {formatSourceLabel(trigger.source, labels)}
                </span>
              </div>
              {trigger.matchedText ? <p className="mt-2 text-sm font-medium text-slate-800">{labels.matched}: {trigger.matchedText}</p> : null}
              <p className="mt-2 break-words text-sm leading-7 text-slate-700">{trigger.explanation}</p>
              {trigger.regulatoryReference ? (
                <p className="mt-2 text-xs font-medium text-slate-500">{trigger.regulatoryReference}</p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">{labels.noTriggers}</p>
      )}
    </section>
  );
}
