import { CheckCircle2, Loader2 } from "lucide-react";
import icon from "../assets/medikrom-icon.png";

export default function LoadingPanel({ labels }) {
  return (
    <div data-loading-overlay="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-xl">
      <section
        aria-live="polite"
        role="status"
        className="w-full max-w-lg rounded-3xl border border-white/80 bg-white/95 p-5 shadow-2xl shadow-teal-950/25 ring-1 ring-slate-950/5 backdrop-blur transition-all duration-300 sm:p-6"
      >
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <img src={icon} alt="MediKrom" className="h-14 w-14 object-contain" />
            <Loader2 aria-hidden="true" className="absolute -right-1 -top-1 animate-spin text-teal-700 drop-shadow-sm" size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-950 sm:text-lg">{labels.analyzing}</h2>
            <p className="text-sm leading-7 text-slate-600">{labels.reviewedByAi}</p>
          </div>
        </div>

        <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="medikrom-progress-bar h-full w-2/3 rounded-full bg-gradient-to-r from-teal-600 via-cyan-500 to-sky-500 shadow-sm" />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {labels.loadingSteps.map((step) => (
            <div key={step} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium leading-6 text-slate-700">
              <CheckCircle2 aria-hidden="true" className="shrink-0 text-teal-700" size={16} />
              <span>{step}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
