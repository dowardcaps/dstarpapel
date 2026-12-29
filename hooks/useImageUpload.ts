"use client";

import { useCallback, useEffect, useState } from "react";
import { readImage } from "@/lib/image";
import type { SourceImage } from "@/lib/types";

export function useImageUpload() {
  const [image, setImage] = useState<SourceImage | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const upload = useCallback(async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      setImage(await readImage(file));
    } catch {
      setError("Could not read that file. Use a JPG, PNG or WEBP image.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  return { image, error, loading, upload };
}
