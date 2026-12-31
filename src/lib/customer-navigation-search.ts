const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const ALEF_VARIANTS = /[أإآٱ]/g;

/** Normalize Arabic spelling variants for forgiving customer-menu search. */
export function normalizeCustomerNavigationSearch(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("ar-YE")
    .replace(ARABIC_MARKS, "")
    .replace(ALEF_VARIANTS, "ا")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}
