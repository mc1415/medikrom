import { ImagePlus, Loader2, ScanLine } from "lucide-react";
import TextBox from "./TextBox.jsx";

export default function UploadCard({
  image,
  imagePreview,
  caption,
  userContext,
  loading,
  labels,
  onImageChange,
  onCaptionChange,
  onContextChange,
  onSubmit
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-soft backdrop-blur transition-all duration-300 sm:p-6">
      <form className="space-y-5" onSubmit={onSubmit}>
        <div>
          <label className="block text-sm font-semibold text-slate-800" htmlFor="image">
            {labels.uploadImageLabel} <span className="text-red-600">*</span>
          </label>
          <label
            htmlFor="image"
            className="mt-2 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-teal-300 bg-gradient-to-br from-teal-50 to-sky-50 px-4 py-6 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-600 hover:shadow-md focus-within:ring-4 focus-within:ring-teal-100"
          >
            {imagePreview ? (
              <div className="w-full">
                <img
                  src={imagePreview}
                  alt={labels.imagePreviewAlt}
                  className="mx-auto max-h-64 rounded-xl object-contain shadow-sm sm:max-h-80"
                />
                <p className="mt-3 text-sm font-semibold text-teal-800">{labels.tapToChangeImage}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-teal-800">
                <ImagePlus aria-hidden="true" size={32} />
                <div>
                  <p className="font-semibold">{labels.uploadImageTitle}</p>
                  <p className="text-sm text-teal-700">{labels.uploadImageHint}</p>
                </div>
              </div>
            )}
          </label>
          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onImageChange}
            className="sr-only"
            required={!image}
            disabled={loading}
          />
          {image ? <p className="mt-2 text-xs text-slate-500">{image.name}</p> : null}
        </div>

        <TextBox
          id="caption"
          label={labels.caption}
          value={caption}
          onChange={onCaptionChange}
          placeholder={labels.captionPlaceholder}
          rows={7}
          required
        />

        <TextBox
          id="context"
          label={labels.context}
          value={userContext}
          onChange={onContextChange}
          placeholder={labels.contextPlaceholder}
          rows={4}
        />

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-md disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:translate-y-0 sm:w-auto"
        >
          {loading ? <Loader2 aria-hidden="true" className="animate-spin" size={18} /> : <ScanLine aria-hidden="true" size={18} />}
          {loading ? labels.analyzing : labels.analyze}
        </button>
      </form>
    </section>
  );
}
