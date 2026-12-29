import {
  PDFDocument,
  PDFPage,
  PrintScaling,
  StandardFonts,
  clip,
  endPath,
  popGraphicsState,
  pushGraphicsState,
  rectangle,
  rgb,
} from "pdf-lib";
import { inchesToPoints as pt } from "./units";
import type { Layout, SourceImage, Tile } from "./types";

const INK = rgb(0, 0, 0);

async function createDocument() {
  const doc = await PDFDocument.create();
  // Asks PDF viewers to default to 100% instead of "Fit to page".
  doc.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  return doc;
}

/** Short lines in the margin that mark where to trim each sheet. */
function drawCropMarks(page: PDFPage, layout: Layout, tile: Tile) {
  const length = pt(Math.min(layout.margin * 0.8, 0.25));
  if (length <= 0) return;

  const left = pt(layout.margin);
  const right = left + pt(tile.width);
  const top = page.getHeight() - pt(layout.margin);
  const bottom = top - pt(tile.height);
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: 0.4, color: INK });

  for (const x of [left, right]) {
    line(x, top, x, top + length);
    line(x, bottom, x, bottom - length);
  }
  for (const y of [top, bottom]) {
    line(left, y, left - length, y);
    line(right, y, right + length, y);
  }
}

export async function buildPosterPdf(
  layout: Layout,
  image: SourceImage,
  cropMarks: boolean,
): Promise<Uint8Array> {
  const doc = await createDocument();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  // Embedded once and reused by every page, so tiling does not bloat the file.
  const picture =
    image.type === "png" ? await doc.embedPng(image.bytes) : await doc.embedJpg(image.bytes);

  for (const tile of layout.tiles) {
    const page = doc.addPage([pt(layout.paper.width), pt(layout.paper.height)]);
    const top = page.getHeight() - pt(layout.margin);
    const left = pt(layout.margin);

    page.pushOperators(
      pushGraphicsState(),
      rectangle(left, top - pt(tile.height), pt(tile.width), pt(tile.height)),
      clip(),
      endPath(),
    );
    page.drawImage(picture, {
      x: left + pt(layout.image.x - tile.x),
      y: top - pt(layout.image.y - tile.y) - pt(layout.image.height),
      width: pt(layout.image.width),
      height: pt(layout.image.height),
    });
    page.pushOperators(popGraphicsState());

    if (cropMarks) drawCropMarks(page, layout, tile);

    if (layout.tiles.length > 1 && layout.margin >= 0.15) {
      page.drawText(`Row ${tile.row + 1} of ${layout.rows}, Column ${tile.col + 1} of ${layout.cols}`, {
        x: left + pt(0.35),
        y: pt(layout.margin) / 2 - 3,
        size: 7,
        font,
        color: INK,
      });
    }
  }

  return doc.save();
}

/** A page with two 5-inch lines, used to measure how far off a printer is. */
export async function buildTestPagePdf(): Promise<Uint8Array> {
  const doc = await createDocument();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([pt(8.5), pt(11)]);
  const origin = { x: pt(1.5), y: pt(3) };
  const length = pt(5);
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: 0.75, color: INK });
  const text = (value: string, x: number, y: number) =>
    page.drawText(value, { x, y, size: 11, font, color: INK });

  line(origin.x, origin.y, origin.x + length, origin.y);
  line(origin.x, origin.y, origin.x, origin.y + length);
  for (let inch = 0; inch <= 5; inch++) {
    line(origin.x + pt(inch), origin.y, origin.x + pt(inch), origin.y - 8);
    line(origin.x, origin.y + pt(inch), origin.x - 8, origin.y + pt(inch));
  }

  text("Printer test page. Print at Actual size / 100%.", pt(1.5), pt(9.5));
  text("Measure both lines with a ruler. Each should be exactly 5 inches.", pt(1.5), pt(9.2));
  text("Horizontal (first tick to last tick)", origin.x, origin.y - 24);
  text("Vertical", origin.x, origin.y + length + 10);

  return doc.save();
}
