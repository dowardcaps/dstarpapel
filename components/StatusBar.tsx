"use client";

import type { PreviewView } from "./Preview";

interface Props {
  pages: { total: number; cols: number; rows: number } | null;
  sizeLabel: string;
  view: PreviewView;
  onView: (view: PreviewView) => void;
  zoom: number;
  onZoom: (zoom: number) => void;
}

const VIEWS: { value: PreviewView; label: string }[] = [
  { value: "assembled", label: "Assembled" },
  { value: "pages", label: "Pages" },
];

export default function StatusBar({ pages, sizeLabel, view, onView, zoom, onZoom }: Props) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-white px-3 py-1.5 text-sm">
      <p aria-live="polite">
        <strong>Total pages: {pages ? pages.total : 0}</strong>
        {pages && pages.total > 1 && ` (${pages.cols} across × ${pages.rows} down)`}
        <span className="ml-3 text-slate-500">{sizeLabel}</span>
      </p>

      <div className="flex items-center gap-3">
        <div className="flex">
          {VIEWS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => onView(option.value)}
              className={`border px-3 py-0.5 text-xs first:rounded-l last:rounded-r ${
                view === option.value ? "border-slate-700 bg-slate-700 text-white" : "border-slate-300"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs">
          Zoom
          <input type="range" min={30} max={100} step={5} value={zoom} onChange={(e) => onZoom(Number(e.target.value))} />
          <span className="w-9 text-right">{zoom}%</span>
        </label>
      </div>
    </footer>
  );
}
