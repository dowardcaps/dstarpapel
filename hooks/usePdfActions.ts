"use client";

import { useState } from "react";
import { downloadPdf, printPdf } from "@/lib/output";
import { buildPosterPdf, buildTestPagePdf } from "@/lib/pdf";
import type { Layout, SourceImage } from "@/lib/types";

export function usePdfActions(layout: Layout | null, image: SourceImage | null, cropMarks: boolean) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch {
      setError("Could not create the PDF. Try a smaller image.");
    } finally {
      setBusy(false);
    }
  };

  const withPoster = (use: (bytes: Uint8Array) => void) =>
    run(async () => {
      if (layout && image) use(await buildPosterPdf(layout, image, cropMarks));
    });

  return {
    busy,
    error,
    save: () =>
      withPoster((bytes) => downloadPdf(bytes, `${image?.name.replace(/\.[^.]+$/, "") || "poster"}-print.pdf`)),
    print: () => withPoster(printPdf),
    saveTestPage: () => run(async () => downloadPdf(await buildTestPagePdf(), "printer-test-page.pdf")),
  };
}
