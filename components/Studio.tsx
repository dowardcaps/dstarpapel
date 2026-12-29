"use client";

import { useMemo } from "react";
import Controls from "./Controls";
import Preview from "./Preview";
import { useImageUpload } from "@/hooks/useImageUpload";
import { usePdfActions } from "@/hooks/usePdfActions";
import { usePosterSettings } from "@/hooks/usePosterSettings";
import { effectiveDpi, planLayout } from "@/lib/layout";
import { formatNumber, fromInches } from "@/lib/units";

export default function Studio() {
  const { image, error: uploadError, loading, upload } = useImageUpload();
  const api = usePosterSettings();
  const { settings, unit } = api;

  const result = useMemo(() => (image ? planLayout(settings, image) : null), [settings, image]);
  const layout = result?.ok ? result.layout : null;
  const actions = usePdfActions(layout, image, settings.cropMarks && settings.paperId !== "exact");

  const dpi = layout && image ? effectiveDpi(layout, image) : null;
  const ratioDiffers =
    image !== null &&
    Math.abs(settings.print.width / settings.print.height / (image.width / image.height) - 1) > 0.01;
  const size = (inches: number) => formatNumber(fromInches(inches, unit), 2);

  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[20rem_1fr]">
      <aside className="space-y-4 rounded-xl bg-white p-4 shadow-sm">
        <h1 className="text-lg font-bold">DS Poster Print</h1>
        <label
          className="block cursor-pointer rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-sm hover:border-fuchsia-600"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void upload(e.dataTransfer.files[0]);
          }}
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
          {loading ? "Reading image…" : image ? "Change image" : "Upload or drop an image"}
          {image && (
            <span className="mt-1 block truncate text-xs text-slate-500">
              {image.name} · {image.width} × {image.height} px
            </span>
          )}
        </label>
        {uploadError && <p role="alert" className="text-sm text-red-700">{uploadError}</p>}

        <Controls api={api} image={image} onSaveTestPage={actions.saveTestPage} />
      </aside>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
          <p className="text-sm">
            {layout ? (
              <>
                <strong>{size(settings.print.width)} × {size(settings.print.height)} {unit}</strong>
                {" · "}
                {layout.tiles.length} {layout.tiles.length === 1 ? "page" : `pages (${layout.cols} across × ${layout.rows} down)`}
              </>
            ) : (
              "Upload an image to see the layout."
            )}
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn border border-slate-300 bg-white" disabled={!layout || actions.busy} onClick={actions.print}>
              Print
            </button>
            <button type="button" className="btn bg-fuchsia-700 text-white" disabled={!layout || actions.busy} onClick={actions.save}>
              {actions.busy ? "Working…" : "Save as PDF"}
            </button>
          </div>
        </div>

        {layout && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            In the print dialog choose <strong>Actual size</strong> or <strong>100%</strong>, never “Fit to page”, and select the same paper size as above.
          </p>
        )}
        {layout && ratioDiffers && settings.fit !== "stretch" && !api.locked && (
          <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
            The image and the print size have different proportions, so {settings.fit === "fit" ? "there will be white space" : "some edges will be cropped"}. Check with your customer before printing.
          </p>
        )}
        {dpi !== null && dpi < 72 && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Low resolution: about {Math.round(dpi)} pixels per inch at this size. It may look blurry up close.
          </p>
        )}
        {result && !result.ok && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{result.error}</p>}
        {actions.error && <p role="alert" className="text-sm text-red-700">{actions.error}</p>}

        {layout && image && <Preview layout={layout} image={image} />}
      </section>
    </main>
  );
}
