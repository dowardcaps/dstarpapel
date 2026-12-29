const toUrl = (bytes: Uint8Array) =>
  URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const url = toUrl(bytes);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

let printFrame: HTMLIFrameElement | null = null;
let printUrl = "";

/** Prints the generated PDF itself, not the web page. */
export function printPdf(bytes: Uint8Array) {
  printFrame?.remove();
  if (printUrl) URL.revokeObjectURL(printUrl);
  printUrl = toUrl(bytes);

  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } catch {
      window.open(printUrl, "_blank");
    }
  };
  frame.src = printUrl;
  document.body.appendChild(frame);
  printFrame = frame;
}
