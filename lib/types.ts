export type Unit = "in" | "ft" | "cm" | "mm" | "m";
export type FitMode = "fit" | "fill" | "stretch";
export type Orientation = "auto" | "portrait" | "landscape";

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export interface SourceImage {
  name: string;
  url: string;
  bytes: Uint8Array;
  type: "png" | "jpg";
  width: number; // pixels
  height: number; // pixels
}

/** All lengths are in inches. */
export interface PosterSettings {
  print: Size;
  paperId: string;
  customPaper: Size;
  orientation: Orientation;
  margin: number;
  overlap: number;
  fit: FitMode;
  cropMarks: boolean;
  /** Printer correction factors (1 = no correction). */
  correction: { x: number; y: number };
}

export interface Tile extends Rect {
  row: number;
  col: number;
}

export interface Layout {
  paper: Size;
  margin: number;
  overlap: { x: number; y: number };
  poster: Size;
  image: Rect; // image placement relative to the poster's top-left
  cols: number;
  rows: number;
  tiles: Tile[];
}

export type LayoutResult = { ok: true; layout: Layout } | { ok: false; error: string };
