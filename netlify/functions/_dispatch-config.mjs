const CITY_ALIASES = new Map([
  ["city of north vancouver", "north vancouver"],
  ["district of north vancouver", "north vancouver"],
  ["north vancouver city", "north vancouver"],
  ["north vancouver district", "north vancouver"],
  ["city of langley", "langley"],
  ["township of langley", "langley"],
  ["langley city", "langley"],
  ["langley township", "langley"],
]);
const normalize = (value = "") => {
  const normalized = String(value).trim().toLowerCase();
  return CITY_ALIASES.get(normalized) || normalized;
};

// No contractors are currently configured.
// Add a contractor here only after coverage, categories, contact details, and consent/routing requirements are verified.
export const CONTRACTORS = [];

export function selectContractor({ city, category, detail }) {
  const cityNorm = normalize(city);
  const categoryNorm = normalize(category);
  const detailNorm = normalize(detail);

  return CONTRACTORS.find((contractor) => {
    const cityMatch = contractor.cities.some((c) => normalize(c) === cityNorm);
    if (!cityMatch) return false;

    const categoryMatch = contractor.categories.some((c) => normalize(c) === categoryNorm);
    const detailMatch = (contractor.detailKeywords || []).some((keyword) => detailNorm.includes(normalize(keyword)));

    // Require the registered category; free-text keywords must never widen consent or coverage.
    return categoryMatch && (!contractor.detailKeywords?.length || detailMatch);
  }) || null;
}
