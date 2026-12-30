export function formatInr(amount) {
  if (amount === null || amount === undefined || amount === "") return "TBD";
  const value = Number(amount);
  if (Number.isNaN(value)) return "TBD";
  if (value === 0) return "Free";
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const CATEGORY_LABELS = {
  school: "School",
  college: "College",
  working_professional: "Working professional",
};

export function formatCategory(category) {
  return CATEGORY_LABELS[category] || category || "—";
}
