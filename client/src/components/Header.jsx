import { BookOpen, HeartHandshake, ShieldCheck } from "lucide-react";
import LanguageSwitch from "./LanguageSwitch.jsx";
import logo from "../assets/medikrom-logo.png";

export default function Header({ language, setLanguage, labels, onOpenDocument, onOpenDonation }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <img src={logo} alt="MediKrom logo" className="h-12 w-auto shrink-0 object-contain sm:h-14" />
          <div className="min-w-0">
            <p className="hidden text-sm leading-6 text-slate-600 xs:block sm:block">
              {labels.tagline}
            </p>
          </div>
        </div>
        <div className="flex flex-row flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenDocument}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <BookOpen aria-hidden="true" size={17} />
            {labels.viewPrakasDocument}
          </button>
          <div className="hidden rounded-lg border border-teal-100 bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800 md:block">
            <ShieldCheck aria-hidden="true" className="mr-1.5 inline" size={16} />
            {labels.headerBadge}
          </div>
          <button
            type="button"
            onClick={onOpenDonation}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800 shadow-sm transition hover:bg-teal-100"
          >
            <HeartHandshake aria-hidden="true" size={17} />
            {labels.donate}
          </button>
          <LanguageSwitch language={language} setLanguage={setLanguage} labels={labels} />
        </div>
      </div>
    </header>
  );
}
