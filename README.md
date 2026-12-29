# DS Poster Print

Print an image at an exact size, on one page or tiled across many sheets.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. For Vercel, import the folder as a Next.js project.

## How to use

1. Upload a JPG, PNG or WEBP image.
2. Set the unit, width and height (default 3 × 4 ft).
3. Choose Fit, Fill or Stretch, then the paper size.
4. Save as PDF or Print. Always print at **Actual size / 100%**.

## Assembling tiled sheets

Pages run left to right, top to bottom. Keep the first column's left margin and the
top row's top margin if you like. On every other sheet, trim the left and/or top
margin at the crop marks, then lay it over the glue overlap of the sheet before it.
Trim the outer edges last.

## Accuracy

Set the margin at least as large as your printer's non-printable border.
If a ruler shows the printer is slightly off, use **Printer calibration**.

## Structure

- `lib/`   geometry (`layout.ts`), PDF (`pdf.ts`), units, paper, image, output
- `hooks/` state and actions
- `components/` UI only
