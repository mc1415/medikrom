const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? "http://localhost:3001" : "");

export async function analyzePost({ image, caption, userContext, checklist, language }) {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("caption", caption);
  formData.append("userContext", userContext);
  formData.append("checklist", JSON.stringify(checklist));
  formData.append("language", language || "km");

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    body: formData
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.detail || payload.error || "Analysis failed.");
  }

  return payload;
}
