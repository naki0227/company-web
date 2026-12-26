import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";

type Release = { version: string; date: string; title: string; notes: string };

const SHOWN = 5;
const HEADING = /^## (\S+?)（(\d{4}-\d{2}-\d{2})）(.*)$/;

/** Reads content/releases/<product>.md: `## 2.3（2026-12-20）What it brought`, then the notes. Newest first. */
function load(root: string, product: string): Release[] {
  const file = `content/releases/${product}.md`;
  const list: (Omit<Release, "notes"> & { lines: string[] })[] = [];
  for (const line of readFileSync(join(root, file), "utf8").split(/\r?\n/)) {
    if (!line.startsWith("## ")) {
      if (line.trim() && !list.length) throw new Error(`${file}: "${line}" stands before the first version`);
      list.at(-1)?.lines.push(line);
      continue;
    }
    const m = HEADING.exec(line);
    if (!m) throw new Error(`${file}: "${line}" must look like "## 2.3（2026-12-20）休憩ボタン"`);
    list.push({ version: m[1], date: m[2], title: m[3].trim(), lines: [] });
  }
  if (list.some((r, i) => i && r.date > list[i - 1].date)) throw new Error(`${file}: the newest version goes first`);
  return list.map(({ lines, ...r }) => ({ ...r, notes: new Marked().parse(lines.join("\n").trim(), { async: false }) }));
}

/**
 * Fills `<section data-releases="studyreel">` in a product's page: the newest five versions, the rest
 * behind もっと見る. A version with a post of its own (`studyreel-2-3`) links to it.
 */
export function withReleases(page: string, root: string) {
  return page.replace(/<section data-releases="([a-z-]+)"><\/section>/g, (_, product: string) => {
    const rows = load(root, product).map(({ version, date, title, notes }, i) => {
      const head = `<b>${version}</b><time datetime="${date}">${date.replace(/-/g, ".")}</time><span>${title}</span>`;
      const post = `${product}-${version.replace(/\./g, "-")}`;
      const more = existsSync(join(root, `content/blog/${post}.md`)) ? `<p><a href="/blog/${post}">くわしく読む</a></p>` : "";
      return `<li>${notes || more ? `<details class="fold"${i ? "" : " open"}><summary>${head}</summary><div>${notes}${more}</div></details>` : `<p class="rel">${head}</p>`}</li>`;
    });
    const rest = rows.slice(SHOWN);
    return `<section id="releases" class="releases"><h2>更新履歴</h2><ol>${rows.slice(0, SHOWN).join("")}</ol>${
      rest.length ? `<details class="fold releases-more"><summary>もっと見る（ほか ${rest.length} 件）</summary><ol>${rest.join("")}</ol></details>` : ""
    }</section>`;
  });
}
