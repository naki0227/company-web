import test from "node:test";
import assert from "node:assert/strict";
import { renderDiagram } from "../site/diagrams.ts";

function svgFrom(html) {
  const [, base64] = /src="data:image\/svg\+xml;base64,([^"]+)"/.exec(html) || [];
  assert.ok(base64, "diagram must render into an isolated SVG image");
  return Buffer.from(base64, "base64").toString();
}

test("renders a Japanese sequence diagram with an accessible description and source", async () => {
  const source = `sequenceDiagram
    accTitle: 名前解決
    accDescr: ブラウザからDNSへ問い合わせる
    participant B as ブラウザ
    participant D as DNS
    B->>D: IPは？
    D-->>B: IPアドレス`;
  const html = await renderDiagram(source, "test-sequence");
  assert.match(html, /alt="名前解決。ブラウザからDNSへ問い合わせる"/);
  assert.match(html, /<details class="diagram-source">/);
  assert.match(html, /B-&gt;&gt;D/);
  const svg = svgFrom(html);
  assert.match(svg, /<svg[\s\S]*class="mermaid mermaid-sequence"/);
  assert.match(svg, /ブラウザ/);
  assert.match(svg, /IPアドレス/);
  assert.match(html, /width="\d+" height="\d+"/);
  assert.doesNotMatch(svg, /<script(?:\s|>)/i);
});

test("renders standard flowchart syntax as static SVG", async () => {
  const html = await renderDiagram('flowchart TD\nA["DNS"] --> B["HTTP"]', "test-flow");
  const svg = svgFrom(html);
  assert.match(svg, /mermaid-flowchart/);
  assert.match(svg, /DNS/);
  assert.match(svg, /HTTP/);
});

test("invalid Mermaid fails instead of silently publishing source as a diagram", async () => {
  await assert.rejects(renderDiagram("not a diagram", "test-invalid"));
});
