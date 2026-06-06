import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

const PRAKAS_PDF_BYTES_URL = `${import.meta.env.BASE_URL}prakas_document.dat`;
const OFFICIAL_PRAKAS_PDF_URL =
  "https://nsaf.gov.kh/wp-content/uploads/2026/01/%E1%9E%94%E1%9F%92%E1%9E%9A%E1%9E%80%E1%9E%B6%E1%9E%9F_%E1%9E%9F%E1%9F%92%E1%9E%8F%E1%9E%B8%E1%9E%96%E1%9E%B8_%E1%9E%80%E1%9E%B6%E1%9E%9A%E1%9E%95%E1%9F%92%E1%9E%9F%E1%9E%96%E1%9F%92%E1%9E%9C%E1%9E%95%E1%9F%92%E1%9E%9F%E1%9E%B6%E1%9E%99%E1%9E%80%E1%9F%92%E1%9E%93%E1%9E%BB%E1%9E%84%E1%9E%80%E1%9F%92%E1%9E%9A%E1%9E%94%E1%9E%81%E1%9E%8E%E1%9F%92%E1%9E%8C%E1%9E%9C%E1%9E%B7%E1%9E%87%E1%9F%92%E1%9E%87%E1%9E%B6%E1%9E%87%E1%9E%B8%E1%9E%9C%E1%9F%88%E1%9E%9F%E1%9E%BB%E1%9E%81%E1%9E%B6%E1%9E%97%E1%9E%B7%E1%9E%94%E1%9E%B6%E1%9E%9B.pdf";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export default function PrakasPdfModal({ labels, onClose }) {
  const viewerRef = useRef(null);
  const [pdfData, setPdfData] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [viewerWidth, setViewerWidth] = useState(920);
  const [status, setStatus] = useState("loading");
  const [renderError, setRenderError] = useState("");

  const pdfFile = useMemo(() => (pdfData ? { data: pdfData } : null), [pdfData]);
  const pageWidth = Math.max(280, Math.min(viewerWidth - 32, 920));

  useEffect(() => {
    const controller = new AbortController();

    async function loadPdfBytes() {
      try {
        setStatus("loading");
        setRenderError("");
        const response = await fetch(PRAKAS_PDF_BYTES_URL, {
          cache: "no-store",
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`Local PDF returned HTTP ${response.status}.`);
        }

        setPdfData(new Uint8Array(await response.arrayBuffer()));
      } catch (error) {
        if (error?.name !== "AbortError") {
          setRenderError(error?.message || "");
          setStatus("error");
        }
      }
    }

    loadPdfBytes();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!viewerRef.current) {
      return undefined;
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      setViewerWidth(entry.contentRect.width);
    });

    resizeObserver.observe(viewerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  function handleLoadSuccess({ numPages: loadedPages }) {
    setNumPages(loadedPages);
    setStatus("ready");
  }

  function handleLoadError(error) {
    setRenderError(error?.message || "");
    setStatus("error");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-md sm:p-5" role="dialog" aria-modal="true" aria-labelledby="prakas-pdf-title">
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 id="prakas-pdf-title" className="truncate text-base font-semibold text-slate-950">
              {labels.prakasDocumentTitle}
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">{labels.prakasDocumentDescription}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={OFFICIAL_PRAKAS_PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              aria-label={labels.openPrakasInNewTab}
              title={labels.openPrakasInNewTab}
            >
              <ExternalLink aria-hidden="true" size={18} />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white transition hover:bg-slate-800"
              aria-label={labels.closePrakasDocument}
              title={labels.closePrakasDocument}
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>
        </div>
        <div ref={viewerRef} className="min-h-0 flex-1 overflow-y-auto bg-slate-100">
          {status === "loading" ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm font-medium text-slate-600">
              {labels.loadingPrakasDocument}
            </div>
          ) : null}
          {status === "error" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-900">
                <p>{labels.prakasDocumentError}</p>
                {renderError ? <p className="mt-1 text-xs font-medium text-amber-800">{renderError}</p> : null}
              </div>
              <a
                href={OFFICIAL_PRAKAS_PDF_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                <ExternalLink aria-hidden="true" size={17} />
                {labels.openPrakasInNewTab}
              </a>
            </div>
          ) : null}
          {pdfFile && status !== "error" ? (
            <Document
              file={pdfFile}
              onLoadSuccess={handleLoadSuccess}
              onLoadError={handleLoadError}
              loading={null}
              className="space-y-5 px-3 py-4 sm:px-6"
            >
              {Array.from({ length: numPages }, (_, index) => (
                <Page
                  key={`prakas-page-${index + 1}`}
                  pageNumber={index + 1}
                  width={pageWidth}
                  className="mx-auto overflow-hidden rounded-lg bg-white shadow-sm"
                  loading={<div className="mx-auto h-96 max-w-[920px] rounded-lg bg-white" />}
                />
              ))}
            </Document>
          ) : null}
        </div>
      </div>
    </div>
  );
}
