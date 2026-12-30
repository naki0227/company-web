// Mermaid 13 renders SVG in Node without Chromium, even during Vercel builds.
// Keep it entirely at build time; ordinary pages download no diagram libraries.
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict",
  deterministicIds: true,
  theme: "default",
  themeVariables: {
    primaryColor: "#f7f4ed",
    primaryBorderColor: "#352d26",
    primaryTextColor: "#232323",
    lineColor: "#514a40",
    textColor: "#232323",
    secondaryColor: "#e9e1d5",
    tertiaryColor: "#ffffff",
    actorBkg: "#f7f4ed",
    actorBorder: "#352d26",
    actorTextColor: "#232323",
    signalColor: "#514a40",
    signalTextColor: "#232323",
  },
});

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function renderDiagram(source: string, id: string) {
  const { svg } = await mermaid.render(id, source);
  // An image rather than live inline SVG isolates styles and disables SVG scripts and links.
  const size = /viewBox="[^"]*?\s([\d.]+)\s([\d.]+)"/.exec(svg);
  const width = Math.ceil(Number(size?.[1])) || 640;
  const height = Math.ceil(Number(size?.[2])) || 360;
  const title = /^\s*accTitle:\s*(.+)$/m.exec(source)?.[1]?.trim() || "Mermaidで作成した図";
  const desc = /^\s*accDescr:\s*(.+)$/m.exec(source)?.[1]?.trim();
  const alt = escapeHtml(desc ? title + "。" + desc : title);
  const data = Buffer.from(svg).toString("base64");
  // A readable natural-size diagram can scroll within its own container on a phone.
  // Source remains available as normal HTML, even with JS disabled.
  return `<figure class="diagram"><div class="diagram-scroll" tabindex="0" role="region" aria-label="図（必要に応じて横にスクロール）"><img src="data:image/svg+xml;base64,${data}" alt="${alt}" width="${width}" height="${height}" style="--diagram-width:${Math.max(200, Math.round(width * 0.9))}px" decoding="async"></div><details class="diagram-source"><summary>Mermaid記法を表示</summary><div class="code"><pre><code>${escapeHtml(source)}</code></pre></div></details></figure>\n`;
}
