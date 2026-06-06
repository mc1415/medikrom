import StatusBadge from "./StatusBadge.jsx";
import { formatTriggerLabel } from "../utils/formatTriggerLabel.js";

const BREAKDOWN_KEYS = [
  "patientPrivacy",
  "patientDignity",
  "advertisingClaims",
  "professionalism",
  "permitAndMandatoryDisplay",
  "disclaimersAndConsent"
];

function PdfList({ title, items = [], labels }) {
  return (
    <section data-pdf-block className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <h3 className="text-[13px] font-semibold text-slate-950">{title}</h3>
      {items.length ? (
        <ul className="mt-2 space-y-1.5 text-[10.5px] leading-5 text-slate-700">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[11px] text-slate-500">{labels.noneReported}</p>
      )}
    </section>
  );
}

function PdfText({ title, children, labels }) {
  return (
    <section data-pdf-block className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <h3 className="text-[13px] font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 whitespace-pre-wrap break-words text-[10.5px] leading-5 text-slate-700">
        {children || labels.noneProvided}
      </p>
    </section>
  );
}

export default function ReportPdfTemplate({ report, labels, caption, imagePreview, logo }) {
  if (!report) {
    return null;
  }

  return (
    <div className="w-[794px] space-y-3 bg-white p-6 text-slate-900">
      <header data-pdf-block className="flex items-start justify-between gap-6 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-3">
          <img src={logo} alt="MediKrom" className="h-10 w-auto object-contain" />
        </div>
        <div className="text-right text-[10px] leading-4 text-slate-500">
          <p>{labels.generatedOn}</p>
          <p>{new Date().toLocaleString()}</p>
        </div>
      </header>

      <section data-pdf-block className="rounded-xl border border-teal-100 bg-teal-50 px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <StatusBadge status={report.complianceStatus} labels={labels} />
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase text-slate-500">{labels.riskScore}</p>
            <p className="text-xl font-semibold text-slate-950">{report.riskScore ?? 0}/100</p>
          </div>
        </div>
        <p className="mt-2 whitespace-pre-wrap break-words text-[10.5px] leading-5 text-slate-700">
          {report.executiveSummary}
        </p>
        <p className="mt-2 whitespace-pre-wrap break-words text-[10.5px] font-semibold leading-5 text-slate-900">
          {report.finalRecommendation}
        </p>
      </section>

      {imagePreview || caption ? (
        <section data-pdf-block className="grid grid-cols-[88px_1fr] gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          {imagePreview ? (
            <img src={imagePreview} alt={labels.imagePreviewAlt} className="h-[88px] w-[88px] rounded-lg object-contain" />
          ) : (
            <div />
          )}
          <div>
            <h2 className="text-[13px] font-semibold text-slate-950">{labels.captionPreview}</h2>
            <p className="mt-2 line-clamp-4 whitespace-pre-wrap break-words text-[10.5px] leading-5 text-slate-700">
              {caption || labels.noneProvided}
            </p>
          </div>
        </section>
      ) : null}

      <section data-pdf-block className="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <h3 className="text-[13px] font-semibold text-slate-950">{labels.riskBreakdown}</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {BREAKDOWN_KEYS.map((key) => {
            const item = report.riskBreakdown?.[key] || {};
            return (
              <article key={key} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[10.5px] font-semibold text-slate-900">{labels.riskLabels[key]}</h4>
                  <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                    {labels.stateLabels[item.status] || item.status || labels.unknown}
                  </span>
                </div>
                <p className="mt-1 text-[10px] leading-4 text-slate-700">{item.reason || labels.noDetail}</p>
              </article>
            );
          })}
        </div>
      </section>

      <PdfList title={labels.regulatoryTriggers} items={(report.detectedRegulatoryTriggers || []).map((item) => `${item.severity}: ${formatTriggerLabel(item.trigger, labels)} - ${item.explanation}`)} labels={labels} />
      <PdfList title={labels.specificViolations} items={report.specificViolations} labels={labels} />
      <PdfList title={labels.missingRequiredElements} items={report.missingRequiredElements} labels={labels} />
      <PdfText title={labels.penaltyRiskNote} labels={labels}>{report.penaltyRiskNote}</PdfText>
      <PdfList title={labels.remediation} items={report.remediation} labels={labels} />
      <PdfText title={labels.saferCaption} labels={labels}>{report.saferCaptionRewrite}</PdfText>
      <PdfText title={labels.suggestedDisclaimer} labels={labels}>{report.suggestedDisclaimer}</PdfText>

      <footer data-pdf-block className="border-t border-slate-200 pt-3 text-[10px] leading-4 text-slate-500">
        {labels.pdfDisclaimer}
      </footer>
    </div>
  );
}
