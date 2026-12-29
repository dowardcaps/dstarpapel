import type { PosterSettings, Size } from "./types";

export const PAPERS: { id: string; label: string; size: Size }[] = [
  { id: "a4", label: "A4 (210 × 297 mm)", size: { width: 210 / 25.4, height: 297 / 25.4 } },
  { id: "letter", label: "Short / Letter (8.5 × 11 in)", size: { width: 8.5, height: 11 } },
  { id: "long", label: "Long / Folio (8.5 × 13 in)", size: { width: 8.5, height: 13 } },
  { id: "legal", label: "Legal (8.5 × 14 in)", size: { width: 8.5, height: 14 } },
  { id: "a3", label: "A3 (297 × 420 mm)", size: { width: 297 / 25.4, height: 420 / 25.4 } },
  { id: "tabloid", label: "Tabloid (11 × 17 in)", size: { width: 11, height: 17 } },
];

export const CUSTOM_PAPER = "custom";
/** One page that is exactly the print size, for large-format printers. */
export const EXACT_PAPER = "exact";

export function baseSheetSize(settings: PosterSettings): Size {
  if (settings.paperId === CUSTOM_PAPER) return settings.customPaper;
  return (PAPERS.find((p) => p.id === settings.paperId) ?? PAPERS[0]).size;
}
