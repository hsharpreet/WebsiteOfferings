// Builds preview/dist/northline-preview.html: one self-contained file (CSS, fonts and JS inlined)
// showing the demo tenant site. Used to share the design on a phone without deploying.
//
// Usage: pnpm build && pnpm preview:html
// (needs a finished `next build` so the compiled Tailwind CSS exists in .next/static)

import { build } from "esbuild";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const chunks = join(root, ".next/static/chunks");
const media = join(root, ".next/static/media");

// 1. Compiled CSS from the Next.js build, with fonts inlined (Latin subsets only, to stay small)
const cssFiles = readdirSync(chunks).filter((f) => f.endsWith(".css"));
if (cssFiles.length === 0) throw new Error("No compiled CSS found. Run `pnpm build` first.");
let css = cssFiles.map((f) => readFileSync(join(chunks, f), "utf8")).join("\n");

css = css.replace(/@font-face\{[^}]*\}/g, (face) => {
  const m = face.match(/url\(\.\.\/media\/([^)]+)\)/);
  if (!m) return face;
  if (!/-latin-(ext-)?wght/.test(m[1])) return ""; // drop cyrillic, vietnamese, math, symbols
  const data = readFileSync(join(media, m[1])).toString("base64");
  return face.replace(m[0], `url(data:font/woff2;base64,${data})`);
});

// 2. Client bundle of the tenant site
const result = await build({
  entryPoints: [join(root, "preview/entry.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  write: false,
  alias: {
    "@": root,
    "next/link": join(root, "preview/next-link-shim.tsx"),
  },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

// 3. One HTML file. No <html>/<head>/<body>: the artifact host wraps the page itself.
const html = `<title>Northline Barber Co.</title>
<meta name="description" content="Demo barbershop site with online booking, built with Bookfront.">
<style>
${css}
:root{color-scheme:dark}
body{background:var(--night);color:var(--ice)}
</style>
<div id="root"></div>
<script>${js}</script>
`;

const outDir = join(root, "preview/dist");
mkdirSync(outDir, { recursive: true });
const out = join(outDir, "northline-preview.html");
writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1024).toFixed(0)} KB)`);
