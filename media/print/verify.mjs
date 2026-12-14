// Checks PDF page sizes (pt -> in), PNG pixel sizes, and that the QR decodes to the request URL.
// Needs pdf-lib, pngjs, jsqr installed OUTSIDE the repo: set TOOLS to that node_modules folder.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(path.join(process.argv[2], "x.js"));
const { PDFDocument } = req("pdf-lib");
const { PNG } = req("pngjs");
const jsQR = req("jsqr");
for (const f of fs.readdirSync(HERE).filter((x) => x.endsWith(".pdf"))) {
  const d = await PDFDocument.load(fs.readFileSync(path.join(HERE, f)));
  const p = d.getPage(0).getSize();
  console.log(f, `pages=${d.getPageCount()}`, `${(p.width / 72).toFixed(3)} x ${(p.height / 72).toFixed(3)} in`);
}
for (const f of fs.readdirSync(HERE).filter((x) => x.endsWith(".png"))) {
  const img = PNG.sync.read(fs.readFileSync(path.join(HERE, f)));
  const qr = jsQR(new Uint8ClampedArray(img.data), img.width, img.height);
  console.log(f, `${img.width} x ${img.height} px`, "QR:", qr ? qr.data : "NOT DECODED");
}
