import { EXACT_PAPER, baseSheetSize } from "./paper";
import type { FitMode, Layout, LayoutResult, PosterSettings, Rect, Size, Tile } from "./types";

/**
 * The single source of truth for geometry. The on-screen preview and the PDF
 * both draw from the Layout returned here, so they cannot disagree.
 */

const EPSILON = 1e-6;
const MAX_SHEETS = 400;
const MAX_PDF_PAGE = 200; // inches, the usual PDF page limit

export function placeImage(poster: Size, image: Size, fit: FitMode): Rect {
  if (fit === "stretch") return { x: 0, y: 0, ...poster };
  const scaleX = poster.width / image.width;
  const scaleY = poster.height / image.height;
  const scale = fit === "fit" ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);
  const width = image.width * scale;
  const height = image.height * scale;
  return { x: (poster.width - width) / 2, y: (poster.height - height) / 2, width, height };
}

const countSheets = (total: number, printable: number, overlap: number) =>
  total <= printable + EPSILON ? 1 : Math.ceil((total - overlap) / (printable - overlap) - EPSILON);

function tileSheets(poster: Size, paper: Size, margin: number, overlap: number) {
  const printable = { width: paper.width - margin * 2, height: paper.height - margin * 2 };
  if (printable.width <= overlap || printable.height <= overlap) return null;

  const cols = countSheets(poster.width, printable.width, overlap);
  const rows = countSheets(poster.height, printable.height, overlap);
  return { paper, printable, cols, rows };
}

export function planLayout(settings: PosterSettings, image: Size): LayoutResult {
  const { correction, fit } = settings;
  const poster = {
    width: settings.print.width * correction.x,
    height: settings.print.height * correction.y,
  };
  if (!(poster.width > 0 && poster.height > 0)) {
    return { ok: false, error: "Enter a width and height greater than zero." };
  }

  const exact = settings.paperId === EXACT_PAPER;
  const margin = exact ? 0 : settings.margin;
  const overlap = exact ? 0 : settings.overlap;

  let candidates: Size[];
  if (exact) {
    candidates = [poster];
  } else {
    const { width, height } = baseSheetSize(settings);
    if (!(width > 0 && height > 0)) return { ok: false, error: "Enter a valid paper size." };
    const portrait = { width: Math.min(width, height), height: Math.max(width, height) };
    const landscape = { width: portrait.height, height: portrait.width };
    candidates =
      settings.orientation === "portrait"
        ? [portrait]
        : settings.orientation === "landscape"
          ? [landscape]
          : [portrait, landscape];
  }

  if (candidates.some((c) => c.width > MAX_PDF_PAGE || c.height > MAX_PDF_PAGE)) {
    return { ok: false, error: `A single PDF page cannot exceed ${MAX_PDF_PAGE} inches.` };
  }

  const plans = candidates
    .map((paper) => tileSheets(poster, paper, margin, overlap))
    .filter((plan) => plan !== null)
    .sort((a, b) => a.cols * a.rows - b.cols * b.rows);

  const best = plans[0];
  if (!best) return { ok: false, error: "Margin and overlap leave no printable area on this paper." };
  if (best.cols * best.rows > MAX_SHEETS) {
    return { ok: false, error: `This needs more than ${MAX_SHEETS} sheets. Use bigger paper or a smaller size.` };
  }

  const tiles: Tile[] = [];
  for (let row = 0; row < best.rows; row++) {
    for (let col = 0; col < best.cols; col++) {
      const x = col * (best.printable.width - overlap);
      const y = row * (best.printable.height - overlap);
      tiles.push({
        row,
        col,
        x,
        y,
        width: Math.min(best.printable.width, poster.width - x),
        height: Math.min(best.printable.height, poster.height - y),
      });
    }
  }

  const layout: Layout = {
    paper: best.paper,
    margin,
    overlap: { x: overlap, y: overlap },
    poster,
    image: placeImage(poster, scaleForCorrection(image, correction), fit),
    cols: best.cols,
    rows: best.rows,
    tiles,
  };
  return { ok: true, layout };
}

/** Keeps the picture's proportions right when the two correction factors differ. */
const scaleForCorrection = (image: Size, c: { x: number; y: number }): Size => ({
  width: image.width * c.x,
  height: image.height * c.y,
});

/** Image pixels per printed inch (the weaker of the two directions). */
export function effectiveDpi(layout: Layout, image: Size): number {
  return Math.min(image.width / layout.image.width, image.height / layout.image.height);
}
