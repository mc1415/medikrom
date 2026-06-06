export function formatTriggerLabel(trigger, labels = {}) {
  if (!trigger) {
    return labels.unknown || "UNKNOWN";
  }

  const customLabel = labels.triggerLabels?.[trigger];
  if (customLabel) {
    return customLabel;
  }

  return String(trigger)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());
}

export function formatSourceLabel(source, labels = {}) {
  if (!source) {
    return labels.unknown || "UNKNOWN";
  }

  return labels.sourceLabels?.[source] || formatTriggerLabel(source, labels);
}
