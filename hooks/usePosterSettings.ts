"use client";

import { useCallback, useState } from "react";
import type { PosterSettings, Size, Unit } from "@/lib/types";

const DEFAULTS: PosterSettings = {
  print: { width: 36, height: 48 }, // 3 x 4 ft
  paperId: "a4",
  customPaper: { width: 8.5, height: 13 },
  orientation: "auto",
  margin: 0.25,
  overlap: 0.25,
  fit: "fit",
  cropMarks: true,
  correction: { x: 1, y: 1 },
};

export function usePosterSettings() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [unit, setUnit] = useState<Unit>("ft");
  const [locked, setLocked] = useState(false);

  const update = useCallback(
    (patch: Partial<PosterSettings>) => setSettings((current) => ({ ...current, ...patch })),
    [],
  );

  /** When locked, the other side follows the image's proportions. */
  const setPrintSide = useCallback(
    (side: keyof Size, inches: number, image: Size | null) => {
      setSettings((current) => {
        const print = { ...current.print, [side]: inches };
        if (locked && image) {
          const ratio = image.width / image.height;
          if (side === "width") print.height = inches / ratio;
          else print.width = inches * ratio;
        }
        return { ...current, print };
      });
    },
    [locked],
  );

  const toggleLock = useCallback(
    (next: boolean, image: Size | null) => {
      setLocked(next);
      if (next && image) {
        setSettings((current) => ({
          ...current,
          print: {
            width: current.print.width,
            height: (current.print.width * image.height) / image.width,
          },
        }));
      }
    },
    [],
  );

  return { settings, update, unit, setUnit, locked, setPrintSide, toggleLock };
}

export type PosterSettingsApi = ReturnType<typeof usePosterSettings>;
