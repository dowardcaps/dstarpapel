import type { SourceImage } from "./types";

/**
 * Redraws the upload on a canvas so phone-photo rotation is applied and
 * formats such as WEBP can be embedded in a PDF.
 */
export async function readImage(file: File): Promise<SourceImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = bitmap;
  const type = file.type === "image/png" ? "png" : "jpg";

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");
  if (type === "jpg") {
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Image is too large to process."))),
      type === "png" ? "image/png" : "image/jpeg",
      0.95,
    ),
  );

  return {
    name: file.name,
    url: URL.createObjectURL(blob),
    bytes: new Uint8Array(await blob.arrayBuffer()),
    type,
    width,
    height,
  };
}
