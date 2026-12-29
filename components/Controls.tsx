"use client";

import NumberField from "./NumberField";
import type { PosterSettingsApi } from "@/hooks/usePosterSettings";
import { CUSTOM_PAPER, EXACT_PAPER, PAPERS } from "@/lib/paper";
import type { FitMode, Orientation, Size, Unit } from "@/lib/types";
import { UNITS, fromInches, toInches } from "@/lib/units";

interface Props {
  api: PosterSettingsApi;
  image: Size | null;
  onSaveTestPage: () => void;
}

const FIT_OPTIONS: { value: FitMode; label: string; hint: string }[] = [
  { value: "fit", label: "Fit", hint: "Whole image, may leave white space" },
  { value: "fill", label: "Fill", hint: "No white space, edges are cropped" },
  { value: "stretch", label: "Stretch", hint: "Exact size, image may distort" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</h2>
      {children}
    </section>
  );
}

export default function Controls({ api, image, onSaveTestPage }: Props) {
  const { settings, update, unit, setUnit, locked, setPrintSide, toggleLock } = api;
  const show = (inches: number) => fromInches(inches, unit);
  const exact = settings.paperId === EXACT_PAPER;
  const { correction } = settings;

  // Correction = 5 in / what the ruler actually says, limited to ±10%.
  const measured = (factor: number) => 5 / factor;
  const factorFrom = (inches: number) => (inches >= 4.5 && inches <= 5.5 ? 5 / inches : null);

  return (
    <div className="space-y-4">
      <Section title="Print size">
        <label className="block text-xs font-medium text-slate-600">
          Unit
          <select className="field mt-1" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
            {UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            key={`w-${unit}`}
            label={`Width (${unit})`}
            value={show(settings.print.width)}
            onChange={(v) => setPrintSide("width", toInches(v, unit), image)}
          />
          <NumberField
            key={`h-${unit}`}
            label={`Height (${unit})`}
            value={show(settings.print.height)}
            onChange={(v) => setPrintSide("height", toInches(v, unit), image)}
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={locked} onChange={(e) => toggleLock(e.target.checked, image)} />
          Lock to image proportions
        </label>
        <div className="grid grid-cols-3 gap-1">
          {FIT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={settings.fit === option.value}
              onClick={() => update({ fit: option.value })}
              className={`btn border ${
                settings.fit === option.value
                  ? "border-fuchsia-700 bg-fuchsia-700 text-white"
                  : "border-slate-300 bg-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">{FIT_OPTIONS.find((o) => o.value === settings.fit)?.hint}</p>
      </Section>

      <Section title="Paper">
        <select
          aria-label="Paper size"
          className="field"
          value={settings.paperId}
          onChange={(e) => update({ paperId: e.target.value })}
        >
          {PAPERS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
          <option value={CUSTOM_PAPER}>Custom size</option>
          <option value={EXACT_PAPER}>One page = print size (large format)</option>
        </select>

        {settings.paperId === CUSTOM_PAPER && (
          <div className="grid grid-cols-2 gap-2">
            {(["width", "height"] as const).map((side) => (
              <NumberField
                key={`${side}-${unit}`}
                label={`Paper ${side} (${unit})`}
                value={show(settings.customPaper[side])}
                onChange={(v) =>
                  update({ customPaper: { ...settings.customPaper, [side]: toInches(v, unit) } })
                }
              />
            ))}
          </div>
        )}

        {!exact && (
          <>
            <label className="block text-xs font-medium text-slate-600">
              Orientation
              <select
                className="field mt-1"
                value={settings.orientation}
                onChange={(e) => update({ orientation: e.target.value as Orientation })}
              >
                <option value="auto">Auto (fewest sheets)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="Margin (in)" value={settings.margin} onChange={(margin) => update({ margin })} />
              <NumberField label="Glue overlap (in)" value={settings.overlap} onChange={(overlap) => update({ overlap })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={settings.cropMarks} onChange={(e) => update({ cropMarks: e.target.checked })} />
              Crop marks
            </label>
          </>
        )}
      </Section>

      <details className="border-t border-slate-200 pt-4 text-sm">
        <summary className="cursor-pointer font-semibold">Printer calibration</summary>
        <div className="mt-3 space-y-3">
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
    </div>
  );
}
