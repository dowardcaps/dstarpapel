"use client";

import NumberField from "./NumberField";
import type { PosterSettingsApi } from "@/hooks/usePosterSettings";
import { CUSTOM_PAPER, EXACT_PAPER, PAPERS } from "@/lib/paper";
import type { FitMode, Orientation, Size, Unit } from "@/lib/types";
import { UNITS, fromInches, toInches } from "@/lib/units";

interface Props {
  api: PosterSettingsApi;
  image: (Size & { name: string }) | null;
  loading: boolean;
  onUpload: (file: File | undefined) => void;
  onSaveTestPage: () => void;
}

const FIT_OPTIONS: { value: FitMode; label: string; hint: string }[] = [
  { value: "fit", label: "Fit", hint: "Whole image, may leave white space" },
  { value: "fill", label: "Fill", hint: "No white space, edges are cropped" },
  { value: "stretch", label: "Stretch", hint: "Exact size, image may distort" },
];

/** One ribbon group: controls on top, group name underneath. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col justify-between gap-1 border-r border-slate-200 px-2 last:border-r-0">
      <div className="flex flex-wrap items-end gap-2">{children}</div>
      <h2 className="text-center text-[11px] text-slate-500">{title}</h2>
    </section>
  );
}

export default function Controls({ api, image, loading, onUpload, onSaveTestPage }: Props) {
  const { settings, update, unit, setUnit, locked, setPrintSide, toggleLock } = api;
  const show = (inches: number) => fromInches(inches, unit);
  const exact = settings.paperId === EXACT_PAPER;
  const { correction } = settings;

  // Correction = 5 in / what the ruler actually says, limited to ±10%.
  const measured = (factor: number) => 5 / factor;
  const factorFrom = (inches: number) => (inches >= 4.5 && inches <= 5.5 ? 5 / inches : null);

  return (
    <div className="flex flex-wrap items-stretch gap-y-2 border-b border-slate-300 bg-white py-2">
      <Group title="Image">
        <label
          title={image?.name}
          className="flex h-[3.75rem] w-28 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-slate-300 px-2 text-center text-xs hover:border-fuchsia-600 focus-within:border-fuchsia-600"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onUpload(e.dataTransfer.files[0]);
          }}
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => onUpload(e.target.files?.[0])}
          />
          {loading ? "Reading…" : image ? "Change image" : "Upload or drop image"}
        </label>
      </Group>

      <Group title="Print size">
        <label className="block w-[5.5rem] text-xs font-medium text-slate-600">
          Unit
          <select className="field mt-1" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            {UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </label>
        <div className="w-20">
          <NumberField
            key={`w-${unit}`}
            label="Width"
            value={show(settings.print.width)}
            onChange={(v) => setPrintSide("width", toInches(v, unit), image)}
          />
        </div>
        <div className="w-20">
          <NumberField
            key={`h-${unit}`}
            label="Height"
            value={show(settings.print.height)}
            onChange={(v) => setPrintSide("height", toInches(v, unit), image)}
          />
        </div>
        <label className="flex h-9 items-center gap-1 text-xs">
          <input type="checkbox" checked={locked} onChange={(e) => toggleLock(e.target.checked, image)} />
          Lock ratio
        </label>
      </Group>

      <Group title="Image fit">
        <div className="flex">
          {FIT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              title={option.hint}
              aria-pressed={settings.fit === option.value}
              onClick={() => update({ fit: option.value })}
              className={`h-9 border px-3 text-sm font-semibold first:rounded-l-md last:rounded-r-md ${
                settings.fit === option.value
                  ? "border-fuchsia-700 bg-fuchsia-700 text-white"
                  : "border-slate-300 bg-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Paper">
        <label className="block w-44 text-xs font-medium text-slate-600">
          Paper size
          <select className="field mt-1" value={settings.paperId} onChange={(e) => update({ paperId: e.target.value })}>
            {PAPERS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
            <option value={CUSTOM_PAPER}>Custom size</option>
            <option value={EXACT_PAPER}>One page = print size</option>
          </select>
        </label>
        {settings.paperId === CUSTOM_PAPER &&
          (["width", "height"] as const).map((side) => (
            <div key={`${side}-${unit}`} className="w-20">
              <NumberField
                label={`Paper ${side === "width" ? "W" : "H"}`}
                value={show(settings.customPaper[side])}
                onChange={(v) =>
                  update({ customPaper: { ...settings.customPaper, [side]: toInches(v, unit) } })
                }
              />
            </div>
          ))}
        {!exact && (
          <label className="block w-28 text-xs font-medium text-slate-600">
            Orientation
            <select
              className="field mt-1"
              value={settings.orientation}
              onChange={(e) => update({ orientation: e.target.value as Orientation })}
            >
              <option value="auto">Auto</option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </label>
        )}
      </Group>

      {!exact && (
        <Group title="Sheets (inches)">
          <div className="w-16">
            <NumberField label="Margin" value={settings.margin} onChange={(margin) => update({ margin })} />
          </div>
          <div className="w-16">
            <NumberField label="Overlap" value={settings.overlap} onChange={(overlap) => update({ overlap })} />
          </div>
          <label className="flex h-9 items-center gap-1 text-xs">
            <input type="checkbox" checked={settings.cropMarks} onChange={(e) => update({ cropMarks: e.target.checked })} />
            Crop marks
          </label>
        </Group>
      )}

      <Group title="Printer">
        <details className="relative">
          <summary className="btn flex h-9 cursor-pointer list-none items-center border border-slate-300 py-0">
            Calibrate
          </summary>
          <div className="absolute left-0 z-20 mt-2 w-64 space-y-3 rounded-lg border border-slate-300 bg-white p-3 shadow-lg lg:right-0 lg:left-auto">
            <p className="text-xs text-slate-500">
              Print the test page at 100%, measure both lines, then type what the ruler says (4.5 to 5.5 in).
            </p>
            <button type="button" onClick={onSaveTestPage} className="btn w-full border border-slate-300 bg-white">
              Download test page
            </button>
            <div className="grid grid-cols-2 gap-2">
              {(["x", "y"] as const).map((axis) => (
                <NumberField
                  key={axis}
                  label={axis === "x" ? "Horizontal (in)" : "Vertical (in)"}
                  value={measured(correction[axis])}
                  onChange={(v) => {
                    const factor = factorFrom(v);
                    if (factor) update({ correction: { ...correction, [axis]: factor } });
                  }}
                />
              ))}
            </div>
          </div>
        </details>
      </Group>
    </div>
  );
}
