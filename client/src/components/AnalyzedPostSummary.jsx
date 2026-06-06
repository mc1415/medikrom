import { Download, FilePenLine, RotateCcw, Sparkles } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";

export default function AnalyzedPostSummary({
  report,
  labels,
  imagePreview,
  caption,
  onEdit,
  onAnalyzeAnother,
  onDownloadPdf,
  downloadingPdf
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-soft backdrop-blur transition-all duration-300 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-normal text-teal-700">{labels.analysisComplete}</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-950">{labels.analyzedPost}</h2>
        </div>
        <StatusBadge status={report.complianceStatus} labels={labels} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[112px_1fr]">
        {imagePreview ? (
          <img src={imagePreview} alt={labels.imagePreviewAlt} className="h-auto w-full rounded-xl object-contain sm:w-28" />
        ) : (
          <div className="flex h-28 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">{labels.imageRequired}</div>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles aria-hidden="true" className="text-teal-700" size={16} />
            <span className="text-sm font-semibold text-slate-800">{labels.reviewedByAi}</span>
          </div>
          <p className="mt-2 line-clamp-4 break-words text-sm leading-7 text-slate-600">
            {caption || labels.noneProvided}
          </p>
          <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
            {labels.riskScore}: {report.riskScore ?? 0}/100
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        <button type="button" onClick={onEdit} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          <FilePenLine aria-hidden="true" size={17} />
          {labels.editInput}
        </button>
        <button type="button" onClick={onAnalyzeAnother} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          <RotateCcw aria-hidden="true" size={17} />
          {labels.analyzeAnother}
        </button>
        <button type="button" onClick={onDownloadPdf} disabled={downloadingPdf} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:bg-slate-400">
          <Download aria-hidden="true" size={17} />
          {downloadingPdf ? labels.downloadingPdf : labels.downloadPdf}
        </button>
      </div>
    </section>
  );
}
