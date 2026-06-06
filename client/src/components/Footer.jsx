import { HeartPulse, ShieldCheck } from "lucide-react";
import icon from "../assets/medikrom-icon.png";

export default function Footer({ labels }) {
  return (
    <footer className="mt-6 border-t border-white/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white to-teal-50/70 p-5 shadow-sm">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex items-start gap-4">
              <img src={icon} alt="MediKrom" className="h-12 w-12 shrink-0 rounded-2xl object-contain" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-950">
                  {labels.appName} <span className="font-medium">{labels.appNameKhmer}</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-700">
                  <span>{labels.footerCopyright}</span>
                  <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
                  <span>{labels.footerCredit}</span>
                </div>
                <p className="mt-2 max-w-3xl break-words text-sm leading-7 text-slate-600">
                  {labels.footerDisclaimer}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 lg:justify-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800">
                <ShieldCheck aria-hidden="true" size={14} />
                {labels.headerBadge}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-100 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800">
                <HeartPulse aria-hidden="true" size={14} />
                {labels.reviewedByAi}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
