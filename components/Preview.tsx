"use client";

import { useId } from "react";
import type { Layout, SourceImage } from "@/lib/types";

/** Drawn in inches, straight from the same Layout the PDF uses. */
export default function Preview({ layout, image }: { layout: Layout; image: SourceImage }) {
  const id = useId();
  const { poster, tiles, paper, margin } = layout;
  const gap = Math.max(paper.width, paper.height) * 0.06;
  const picture = (
    <image href={image.url} {...layout.image} preserveAspectRatio="none" />
  );

  return (
    <div className="space-y-6">
      <figure>
        <figcaption className="mb-2 text-sm font-semibold">Assembled print with sheet lines</figcaption>
        <svg
          viewBox={`0 0 ${poster.width} ${poster.height}`}
          className="mx-auto block max-h-[60vh] w-full"
          role="img"
          aria-label="Assembled print"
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
      </figure>

      <figure>
        <figcaption className="mb-2 text-sm font-semibold">Pages as they will print</figcaption>
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${layout.cols}, minmax(0, ${layout.cols === 1 ? "24rem" : "12rem"}))`, justifyContent: "center" }}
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
              <text x={paper.width - gap / 2} y={paper.height - gap / 2} fontSize={gap} textAnchor="end" fill="#64748b">
                {index + 1}
              </text>
            </svg>
          ))}
        </div>
      </figure>
    </div>
  );
}
