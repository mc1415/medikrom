import { useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import UploadCard from "./components/UploadCard.jsx";
import ChecklistPanel from "./components/ChecklistPanel.jsx";
import ComplianceReport from "./components/ComplianceReport.jsx";
import AnalyzedPostSummary from "./components/AnalyzedPostSummary.jsx";
import LoadingPanel from "./components/LoadingPanel.jsx";
import ReportPdfTemplate from "./components/ReportPdfTemplate.jsx";
import Footer from "./components/Footer.jsx";
import PrakasPdfModal from "./components/PrakasPdfModal.jsx";
import DonationModal from "./components/DonationModal.jsx";
import { analyzePost } from "./api/analyzePost.js";
import { translations } from "./i18n/translations.js";
import { createReportFileName, downloadReportPdf } from "./utils/downloadReportPdf.js";
import logo from "./assets/medikrom-logo.png";

const INITIAL_CHECKLIST = {
  legalName: false,
  officialAddress: false,
  contactNumber: false,
  qualification: false,
  permitNumber: false,
  disclaimer: false,
  consentStatement: false
};

export default function App() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [caption, setCaption] = useState("");
  const [userContext, setUserContext] = useState("");
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("km");
  const [showPrakasDocument, setShowPrakasDocument] = useState(false);
  const [showDonation, setShowDonation] = useState(false);
  const [isEditingInput, setIsEditingInput] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const reportTopRef = useRef(null);
  const reportPdfRef = useRef(null);
  const labels = translations[language] || translations.km;

  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "km";
  }, [language]);

  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  useEffect(() => {
    if (report && !isEditingInput) {
      reportTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [report, isEditingInput]);

  function handleImageChange(event) {
    const selectedFile = event.target.files?.[0];
    setImage(selectedFile || null);
    setReport(null);
    setIsEditingInput(true);
    setError("");
  }

  function handleChecklistChange(key, checked) {
    setChecklist((current) => ({ ...current, [key]: checked }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setReport(null);

    if (!image) {
      setError(labels.missingImageError);
      return;
    }

    if (!caption.trim()) {
      setError(labels.missingCaptionError);
      return;
    }

    setLoading(true);
    try {
      const result = await analyzePost({ image, caption, userContext, checklist, language });
      setReport(result);
      setIsEditingInput(false);
    } catch (analysisError) {
      setError(analysisError.message || labels.fallbackError);
    } finally {
      setLoading(false);
    }
  }

  function handleAnalyzeAnother() {
    setImage(null);
    setCaption("");
    setUserContext("");
    setChecklist(INITIAL_CHECKLIST);
    setReport(null);
    setError("");
    setIsEditingInput(true);
  }

  async function handleDownloadPdf() {
    setDownloadingPdf(true);
    try {
      await downloadReportPdf(reportPdfRef.current, createReportFileName());
    } catch (pdfError) {
      setError(pdfError.message || labels.fallbackError);
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-sky-50 text-medikrom-ink">
      <Header
        language={language}
        setLanguage={setLanguage}
        labels={labels}
        onOpenDocument={() => setShowPrakasDocument(true)}
        onOpenDonation={() => setShowDonation(true)}
      />
      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,0.86fr)_minmax(420px,1.14fr)] lg:px-8">
        <div className="space-y-5 transition-all duration-300">
          {!report || isEditingInput ? (
            <>
              <UploadCard
                image={image}
                imagePreview={imagePreview}
                caption={caption}
                userContext={userContext}
                loading={loading}
                labels={labels}
                onImageChange={handleImageChange}
                onCaptionChange={setCaption}
                onContextChange={setUserContext}
                onSubmit={handleSubmit}
              />
              <ChecklistPanel checklist={checklist} onChange={handleChecklistChange} labels={labels} />
            </>
          ) : (
            <AnalyzedPostSummary
              report={report}
              labels={labels}
              imagePreview={imagePreview}
              caption={caption}
              onEdit={() => setIsEditingInput(true)}
              onAnalyzeAnother={handleAnalyzeAnother}
              onDownloadPdf={handleDownloadPdf}
              downloadingPdf={downloadingPdf}
            />
          )}
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-7 text-red-800">
              {error}
            </div>
          ) : null}
        </div>

        <div ref={reportTopRef} className="scroll-mt-24">
          {report ? (
            <ComplianceReport report={report} labels={labels} />
          ) : (
            <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-soft backdrop-blur">
              <p className="text-sm font-semibold uppercase tracking-normal text-teal-700">{labels.readyEyebrow}</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">{labels.readyTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {labels.readyDescription}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {labels.readyItems.map((item) => (
                  <div key={item} className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                    {item}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer labels={labels} />
      {loading ? <LoadingPanel labels={labels} /> : null}
      {showPrakasDocument ? (
        <PrakasPdfModal labels={labels} onClose={() => setShowPrakasDocument(false)} />
      ) : null}
      {showDonation ? (
        <DonationModal labels={labels} onClose={() => setShowDonation(false)} />
      ) : null}
      {report ? (
        <div className="pointer-events-none fixed -left-[9999px] top-0">
          <div ref={reportPdfRef}>
            <ReportPdfTemplate
              report={report}
              labels={labels}
              caption={caption}
              imagePreview={imagePreview}
              logo={logo}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
