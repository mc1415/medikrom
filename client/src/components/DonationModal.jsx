import { Download, X } from "lucide-react";

const DONATION_QR_URL = `${import.meta.env.BASE_URL}donationqr.JPG`;

export default function DonationModal({ labels, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="donation-title">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="donation-title" className="text-base font-semibold text-slate-950">
              {labels.donationTitle}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">{labels.donationDescription}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white transition hover:bg-slate-800"
            aria-label={labels.closeDonation}
            title={labels.closeDonation}
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <div className="px-5 py-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <img src={DONATION_QR_URL} alt={labels.donationQrAlt} className="mx-auto h-auto max-h-[420px] w-full rounded-xl object-contain" />
          </div>
          <a
            href={DONATION_QR_URL}
            download="medikrom-donation-qr.JPG"
            className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download aria-hidden="true" size={17} />
            {labels.downloadDonationQr}
          </a>
        </div>
      </div>
    </div>
  );
}
