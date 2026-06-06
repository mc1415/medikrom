import StatusBadge from "./StatusBadge.jsx";
import RiskBreakdown from "./RiskBreakdown.jsx";
import RegulatoryTriggers from "./RegulatoryTriggers.jsx";

function ListSection({ title, items = [], labels }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {items.length ? (
        <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-700">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="rounded-xl bg-slate-50 px-3 py-2 break-words">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-600">{labels.noneReported}</p>
      )}
    </section>
  );
}

function TextSection({ title, children, labels }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{children || labels.noneProvided}</p>
    </section>
  );
}

export default function ComplianceReport({ report, labels }) {
  if (!report) {
    return null;
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-soft backdrop-blur sm:p-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_180px] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-normal text-teal-700">{labels.reportEyebrow}</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">{labels.reportTitle}</h2>
            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{report.executiveSummary}</p>
            {report.finalRecommendation ? (
              <p className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-sm font-semibold leading-7 text-teal-900">
                {report.finalRecommendation}
              </p>
            ) : null}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            <StatusBadge status={report.complianceStatus} labels={labels} />
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-500">{labels.riskScore}</p>
              <p className="mt-1 text-4xl font-semibold text-slate-950">{report.riskScore ?? 0}</p>
              <p className="text-sm text-slate-500">/100</p>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-600 via-yellow-500 to-red-600"
                style={{ width: `${Math.min(Math.max(Number(report.riskScore) || 0, 0), 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <RegulatoryTriggers triggers={report.detectedRegulatoryTriggers} labels={labels} />
      <RiskBreakdown breakdown={report.riskBreakdown} labels={labels} />
      <ListSection title={labels.specificViolations} items={report.specificViolations} labels={labels} />
      <ListSection title={labels.missingRequiredElements} items={report.missingRequiredElements} labels={labels} />
      <div className="grid gap-5 lg:grid-cols-2">
        <TextSection title={labels.penaltyRiskNote} labels={labels}>{report.penaltyRiskNote}</TextSection>
        <ListSection title={labels.remediation} items={report.remediation} labels={labels} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <TextSection title={labels.saferCaption} labels={labels}>{report.saferCaptionRewrite}</TextSection>
        <TextSection title={labels.suggestedDisclaimer} labels={labels}>{report.suggestedDisclaimer}</TextSection>
      </div>
    </div>
  );
}
