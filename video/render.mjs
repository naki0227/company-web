// Films the self-introduction: node video/render.mjs <out.mp4> [fps] [from] [to]
// Needs `npm run build` first (it serves dist/), Playwright with Chromium, and ffmpeg.
// Frames are taken in four pages side by side; the result does not depend on the machine's speed.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const { chromium } = createRequire("/")("playwright");
const [, , out = "intro.mp4", fps = "60", from = "0", to = ""] = process.argv;
const here = new URL(".", import.meta.url).pathname, dist = join(here, "../dist");
const bundle = join(here, "../node_modules/.cache/intro.cjs");
await build({ entryPoints: [join(here, "intro.tsx")], bundle: true, platform: "node", format: "cjs", outfile: bundle, logLevel: "error" });
const markup = (await import(pathToFileURL(bundle).href)).default.default;
const fonts = "https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&family=Noto+Sans+JP:wght@400;700&display=block";
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><link rel="stylesheet" href="/site/ink.css"><style>${readFileSync(join(here, "intro.css"), "utf8")}</style><body>${markup}`;
const TYPES = { ".css": "text/css", ".webp": "image/webp" };
const server = createServer((req, res) => {
  if (req.url === "/") return res.setHeader("content-type", "text/html").end(html);
  try { const b = readFileSync(join(dist, req.url)); res.setHeader("content-type", TYPES[extname(req.url)] ?? "application/octet-stream").end(b); } catch { res.writeHead(404).end(); }
}).listen(0);
const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  await page.addScriptTag({ path: join(here, "intro.js") }); // after the fonts: it measures the letters
  return page;
};
const pages = await Promise.all([open(), open(), open(), open()]);
const end = Number(to) || (await pages[0].evaluate(() => window.DURATION));
const total = Math.round((end - from) * fps), frames = new Map();
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", fps, "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
let next = 0, written = 0;
await Promise.all(pages.map(async (page) => {
  while (next < total) {
    const i = next++;
    // Two frames of waiting: a face that has just turned towards us may not be painted in the first.
    await page.evaluate((t) => { window.seek(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, Number(from) + i / fps);
    frames.set(i, await page.screenshot({ type: "jpeg", quality: 96 }));
    while (frames.has(written)) { const f = frames.get(written); frames.delete(written++); if (!ff.stdin.write(f)) await new Promise((r) => ff.stdin.once("drain", r)); }
  }
}));
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
await browser.close();
server.close();
