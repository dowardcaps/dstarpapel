"use client";

import { useMemo, useState } from "react";
import Controls from "./Controls";
import Preview, { type PreviewView } from "./Preview";
import StatusBar from "./StatusBar";
import { useImageUpload } from "@/hooks/useImageUpload";
import { usePdfActions } from "@/hooks/usePdfActions";
import { usePosterSettings } from "@/hooks/usePosterSettings";
import { planLayout } from "@/lib/layout";
import { EXACT_PAPER } from "@/lib/paper";
import { formatNumber, fromInches } from "@/lib/units";

export default function Studio() {
  const { image, error: uploadError, loading, upload } = useImageUpload();
  const api = usePosterSettings();
  const { settings, unit } = api;
  const [view, setView] = useState<PreviewView>("assembled");
  const [zoom, setZoom] = useState(85);

  const result = useMemo(() => (image ? planLayout(settings, image) : null), [settings, image]);
  const layout = result?.ok ? result.layout : null;
  const actions = usePdfActions(layout, image, settings.cropMarks && settings.paperId !== EXACT_PAPER);

  const size = (inches: number) => formatNumber(fromInches(inches, unit), 2);
  const error = uploadError || actions.error || (result && !result.ok ? result.error : "");

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-3 bg-fuchsia-800 px-3 py-1.5 text-white">
        <h1 className="text-sm font-bold">DS Poster Print</h1>
        <div className="flex gap-2">
          <button type="button" className="btn border border-white/60 py-1.5" disabled={!layout || actions.busy} onClick={actions.print}>
            Print
          </button>
          <button type="button" className="btn bg-white py-1.5 text-fuchsia-800" disabled={!layout || actions.busy} onClick={actions.save}>
            {actions.busy ? "Working…" : "Save as PDF"}
          </button>
        </div>
      </header>

      <Controls
        api={api}
        image={image}
        loading={loading}
        onUpload={(file) => void upload(file)}
        onSaveTestPage={actions.saveTestPage}
      />

      {error && <p role="alert" className="bg-red-50 px-3 py-1.5 text-sm text-red-800">{error}</p>}

      <section className="relative min-h-64 flex-1">
        {layout && image ? (
          <Preview layout={layout} image={image} view={view} zoom={zoom} />
        ) : (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-500">
            Upload an image to see the preview.
          </p>
        )}
      </section>

      <StatusBar
        pages={layout ? { total: layout.tiles.length, cols: layout.cols, rows: layout.rows } : null}
        sizeLabel={`${size(settings.print.width)} × ${size(settings.print.height)} ${unit}`}
        view={view}
        onView={setView}
        zoom={zoom}
        onZoom={setZoom}
      />
    </main>
  );
}
