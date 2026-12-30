# Enludus Company Web

Official website for **Enludus**, the trade name under which Ibuki Nagase (sole proprietor) makes and runs software.

Built with Vite, React and TypeScript: ink on white, puffy stickers in each product's own colour, and one accent that only shows on what is moving. Links into a product are closed books: pressing one opens it, riffles its pages and moves into the page, and going back shuts it again. Each page can have its own pale ground and accent, taken from the product's own screens. The main products:

- **StudyReel** — study recorder for iPhone and iPad
- **UsefulMap** — travel-mode comparison for iPhone and iPad
- **Career** — job-fit checker: https://career.enludus.com
- **Logiscore** — sends data as sound: https://logiscore.enludus.com
- **Gojuon Minesweeper** — word-guessing game: https://minesweeper.enludus.com

## Stack

- Vite
- React 19
- TypeScript
- Vanilla CSS
- Vercel

## Local development

Run npm install and npm run dev.

Production build: npm run build.

## Deploy to Vercel

1. Import this GitHub repository in Vercel.
2. Vercel should detect Vite automatically.
3. Build command: npm run build
4. Output directory: dist
5. Add enludus.com (and optionally www.enludus.com) under Project → Settings → Domains.
6. Apply the DNS records Vercel shows for the domain.

No environment variables are required.

## Routes

| URL | Source |
|---|---|
| `/` | Japanese top page (`index.html` → `src/App.tsx`) |
| `/en` | English top page (`en.html` → same app, `lang="en"`) |
| `/products`, `/about`, `/contact` and `/en/…` | All products, what Enludus is, how to write. Static HTML from `site/company.tsx` |
| `/quick`, `/en/quick` | Every way out in one tap: the apps, GitHub, Zenn. Also `site/company.tsx` |
| `/portfolio`, `/portfolio/works`, `/portfolio/experience` and `/en/…` | Portfolio: the short version, then how each thing was made, and jobs and skills. Static HTML from `site/portfolio.ts`; the facts are in `site/profile.ts` and `site/profile-en.ts` |
| `/blog`, `/blog/<slug>` | Blog, static HTML from `content/blog/*.md` |
| `/blog/books`, `/blog/books/<book-id>` | 読んだ技術書・技術誌の一覧と、その本を出典とする記事一覧。 |
| `/blog/<slug>/log`, `/blog/<slug>/log/<date>` | The `## 更新（YYYY-MM-DD）` sections of a post that has five or more, taken out of it by the build. `short:` in the front matter is what the post is called there. No new ones are added |
| `/products/<app>#releases` | An app's versions, from `content/releases/<app>.md` |
| `/blog/feed.xml`, `/sitemap.xml`, `/404` | Generated at build time |
| `/og/*.png` | Open Graph cards for every page and post, generated at build time (`site/og.ts`): the page's colours, its title, and the product's screens or a sticker. Hand-written pages get theirs from their `<title>` ("name — a line about it") |
| `/products/*`, `/privacy` | Hand-written pages in `public/`. The build fills in `<header data-site></header>` and `<footer data-site>…</footer>` and `<nav data-toc></nav>`, the contents (`site/shell.ts`) |

Japanese is the default, at the root; English is under `/en`. Nobody is sent to a language by their browser: the JA / EN switch in the header leads to the other one. `/ja`, the old address of the Japanese top, redirects to `/` (`vercel.json`).

Which page a thing belongs on, when a page gets contents, and what stays on screen while scrolling: `docs/page-structure.md`.

## Content

Company copy and product facts for both languages live in `src/i18n.ts`. The screens fanned out beside each book are `public/img/fan/<sticker>-<1..3>-{300,600}.webp`, 5:9, taken from the App Store listings and the live web apps. The Japanese object is typed from the English one, so a missing or extra key fails `npm run build`. The visual system and responsive behavior live in `src/styles.css`.

Things that appear on more than one page exist once:

| File | What it holds |
|---|---|
| `src/products.ts` | Each product's sticker, the page its book opens, and that page's colours |
| `src/shell.tsx` | Header and footer of every page. `public/site/shell.js` works the menu, hides the header while reading on a phone and marks the current section in the contents |
| `src/blocks.tsx` | Headings, product rows, the list of posts, and the contents of a page |
| `src/stickers.tsx` | Stickers, the logo, books, the fan of screens and the business card |

The portfolio's facts live in `site/profile.ts` (Japanese) and `site/profile-en.ts` (English). Internships and contract work are the lists in `jobs` / `jobsEn`; name a client there only after they have agreed, because this repository is public. While `contract` is empty the page says that work is welcome.

Shared by every page, in `public/site/`:

| File | What it does |
|---|---|
| `ink.css` | Type, colours, each world's `--bg` / `--ink` / `--hot` (`.t-study`, `.t-map`, …), stickers, header, footer, business card, paper sheets, and the page and book animations (at the end) |
| `stickers.js` | Stickers that swell up, the portfolio's opening book, letters that drop, the logo's pieces, the card. Off for reduced motion and Save-Data |
| `paper.js` | Picks the page animation: open a book (`a.bk`), shut it, or turn one page. Uses cross-page view transitions; other browsers just load the page |

Layout is per page type: `src/styles.css` (top), `portfolio.css`, `company.css` (products, about, contact), `site.css` (blog, posts, 404) and `public/products/product.css`. Stickers are the drawings in `src/illustrations.tsx`, listed in `src/sticker-list.ts` and rendered by `src/stickers.tsx`; the product pages hold a pasted copy of that markup. Fonts are Montserrat and Noto Sans JP.

## Self-introduction video

`video/` films a 20-second introduction with the site's own logo, stickers and colours. `video/intro.tsx` is the markup, `video/intro.js` places everything for a given second, and `npm run build && node video/render.mjs intro.mp4` writes a 1920×1080, 60 fps file (needs Playwright's Chromium and ffmpeg). It is not part of the site build.

The film is played from YouTube on `/portfolio` and `/en/portfolio`: put the video's id (the 11 letters after `v=`) into `FILM` in `site/portfolio.ts`. While it is empty the page has no film. Nothing is fetched from YouTube before the picture is pressed, and 「外部サービス」 in `public/privacy.html` says so.

## Writing a blog post

1. Add `content/blog/<slug>.md`. The file name is the URL: `content/blog/hello-world.md` → `/blog/hello-world`. Use lowercase letters, digits and `-`.
2. Start it with front matter:

   ```md
   ---
   title: 記事のタイトル
   date: 2026-10-19
   description: 一覧・検索結果・RSS に出る 1〜2 文の説明
   tags: [設計, Swift]
   # updated: 2026-10-25   (optional)
   # draft: true           (optional: shown in npm run dev only)
   # book: software-design-2027-01 # optional: 読書記録の書籍ID (site/books.ts)
   # type: tech            (optional: a deep technical write-up; default is a readable "story" post)
   ---
   ```

3. Write Markdown (GitHub flavored: tables, code blocks, lists). Code blocks are coloured at build time; tag them with a language (`ts`, `swift`, `rust`, `go`, `bash`, … see `LANGS` in `site/posts.ts`). Every `##` heading becomes a table-of-contents entry once a post has three or more. Put images in `public/blog/<slug>/` and reference them as `/blog/<slug>/image.webp`.
4. `npm run dev` and open `/blog`. Commit and push; the post, its share card (`/og/blog/<slug>.png`), related posts, the portfolio's "Writing" list, the RSS feed and the sitemap update on deploy.

Mermaid: use a fenced `mermaid` code block. The build renders SVG using Mermaid 13 in Node; readers do not download Mermaid. For accessibility provide `accTitle: ...` and `accDescr: ...`. Wide figures scroll inside the article, the source can be opened and copied, and invalid diagrams fail the build with the post identifier.

For reading notes, add a source in `site/books.ts` once per book or magazine issue, then set the post front matter `book` to its ID. The blog, book pages and portfolio share the same articles. Only sources with visible articles are listed. For an eligible book, put the owner-provided Amazon Associates product link in its optional `amazon` field. The details page labels it as advertising, keeps the publisher link, and discloses the association. Do not invent tracking IDs or copy Amazon product images or prices.

The share cards fetch Manrope, Noto Sans JP (subset to the characters used) and DM Mono from Google Fonts during the build. If that fails, every card falls back to `site/og-fallback.png` and the build still succeeds.


## Daily blog sync

A daily routine follows `BLOG_SYNC.md`: it reads each product repository from the commit recorded in `blog-sync.json`, checks App Store versions, compares the code against the posts written about it, and opens one 「ブログ更新」 PR when something is worth adding. The PR also moves the recorded SHAs forward. It never merges.
