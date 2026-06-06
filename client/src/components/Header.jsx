import { ShieldCheck } from "lucide-react";
import LanguageSwitch from "./LanguageSwitch.jsx";
import logo from "../assets/medikrom-logo.png";

export default function Header({ language, setLanguage, labels }) {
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="hidden rounded-lg border border-teal-100 bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800 md:block">
            <ShieldCheck aria-hidden="true" className="mr-1.5 inline" size={16} />
            {labels.headerBadge}
          </div>
          <LanguageSwitch language={language} setLanguage={setLanguage} labels={labels} />
        </div>
      </div>
    </header>
  );
}
