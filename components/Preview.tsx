"use client";

import { useId } from "react";
import type { Layout, SourceImage } from "@/lib/types";

export type PreviewView = "assembled" | "pages";

interface Props {
  layout: Layout;
  image: SourceImage;
  view: PreviewView;
  zoom: number; // percent
}

/** Drawn in inches, straight from the same Layout the PDF uses. */
export default function Preview({ layout, image, view, zoom }: Props) {
  const id = useId();
  const { poster, tiles, paper, margin } = layout;
  const label = Math.max(paper.width, paper.height) * 0.06;
  const picture = <image href={image.url} {...layout.image} preserveAspectRatio="none" />;

  if (view === "assembled") {
    // The SVG scales to whichever side of the free space runs out first.
    return (
      <div className="absolute inset-0 flex items-center justify-center p-3">
        <svg
          viewBox={`0 0 ${poster.width} ${poster.height}`}
          style={{ width: `${zoom}%`, height: `${zoom}%` }}
          role="img"
          aria-label="Assembled print"
          className="overflow-visible"
        >
          <clipPath id={`${id}-poster`}>
            <rect width={poster.width} height={poster.height} />
          </clipPath>
          <rect width={poster.width} height={poster.height} fill="white" />
          <g clipPath={`url(#${id}-poster)`}>{picture}</g>
          {tiles.map((t) => (
            <rect
              key={`${t.row}-${t.col}`}
              x={t.x}
              y={t.y}
              width={t.width}
              height={t.height}
              fill="none"
              stroke="#334155"
              strokeWidth={1}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-auto p-4">
      <div
        className="mx-auto grid w-max gap-2"
        style={{ gridTemplateColumns: `repeat(${layout.cols}, ${(zoom / 100) * (layout.cols === 1 ? 24 : 11)}rem)` }}
      >
        {tiles.map((t, index) => (
          <svg
            key={`${t.row}-${t.col}`}
            viewBox={`0 0 ${paper.width} ${paper.height}`}
            className="w-full bg-white shadow-sm ring-1 ring-slate-300"
            role="img"
            aria-label={`Page ${index + 1}`}
          >
            <clipPath id={`${id}-${index}`}>
              <rect x={t.x} y={t.y} width={t.width} height={t.height} />
            </clipPath>
            <g transform={`translate(${margin - t.x} ${margin - t.y})`}>
              <g clipPath={`url(#${id}-${index})`}>{picture}</g>
            </g>
            <text x={paper.width - label / 2} y={paper.height - label / 2} fontSize={label} textAnchor="end" fill="#64748b">
              {index + 1}
            </text>
          </svg>
        ))}
      </div>
    </div>
  );
}
