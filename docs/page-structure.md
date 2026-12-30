# ページの構成・目次・固定表示のルール

2026-12-25 に調べて決めたもの。数字は 1440×900 の画面で測る。

## ページとURL

- 日本語はルート直下、英語は `/en/` の下。トップも同じで、日本語が `/`、英語が `/en`。
- ブラウザの言語で自動的に移さない。最初は日本語で出し、ヘッダーの JA / EN で選んでもらう。
- 公開済みのURLを変えるときは、`vercel.json` で新しいURLへ転送する（`/ja` → `/`）。
- URLは、読める英単語をハイフンでつなぐ。言語の組は `src/i18n.ts` の `ROUTES` に足す。hreflang・言語の切り替え・サイトマップは、そこから作られる。
- スマホ（390×844）で8画面を超えたら、分けられないか考える。まとめのページには名前と一言だけを置き、詳しい話は下の階層のページに移して、本を入り口にする（ポートフォリオ → `/portfolio/works`、`/portfolio/experience`）。ひと続きで読む長い記事は分けない。
- 日々の学習ログは日英の `/portfolio/learning` にまとめる。原稿は `site/learning.ts`。日付・実際の学習内容・状態・出典を記録し、長い検証記事や読書記録は既存ブログにリンクする。未確認の進捗・資格取得は記載しない。
- 記事に追記を重ねない。新しい話は新しい記事にする。2026-12-26 までに足した「## 更新（YYYY-MM-DD）」は、5つ以上ある記事だけ、ビルドが `/blog/<slug>/log`（一覧）と `/blog/<slug>/log/<日付>` に分ける（`site/posts.ts` の `takeUpdates`）。
- アプリのバージョンは、製品ページの「更新履歴」に出す。原稿は `content/releases/<製品>.md`、ページには `<section data-releases="<製品>"></section>` と書く（`site/releases.ts`）。新しい5件を見せ、残りは「もっと見る」の中。機能の紹介になるものだけ記事も書く。修正だけの回の記事（`type: release`）は一覧に出さず、履歴からだけ開く。
- `/quick`（リンクまとめ）は、名刺や SNS から来た急いでいる人のページ。アプリ・GitHub・Zenn などへ1回のタップで飛べるようにし、説明は置かない。製品を足せば自動で並ぶ。メニューから開く。SNS は `src/social.tsx` に足す。スマホのメニュー、リンクまとめ、ポートフォリオにアイコンつきで出る。
- 運営者情報はトップと `/about` の両方に出す（同じ部品 `Facts`）。
- トップは入り口。製品は大きく3つと本の棚までにして、残りは `/products` に置く。
- 製品を増やすときは `/products` にも載せる。App Store のアイコンはそのまま使わず、ほかと同じ描き方のシールを `src/illustrations.tsx` に足す。未完成の製品は載せない。どこからもリンクされていないページを作らない。
- 製品ページのパンくずは `/products#<id>` に戻す。そこに同じ本があるので、本を閉じる演出がつながる。検索向けのデータは、ビルドがパンくずから作る。

## 余白と、押せる場所

- 画面の端から文字までは `--gutter`（20〜80px）。節の上下の余白は `.sec` の1つだけを使い、ページごとに変えない。
- スマホで押せる行やボタンは、高さ44px以上。行の並びは、間を空けずに行の中の余白で高さを作る。
- 同じ形の並びを続けない。画面を扇形にして下をぼかすのは、トップの出だしと StudyReel、ポートフォリオだけ。`/products` は本と画面をまっすぐ並べ、ぼかさない。
- 見出しの横に、飾りだけのシールを置かない。シールは製品を指すとき（本・一覧・製品ページ）と、最初の画面で使う。
- 記事の一覧は、いちばん新しい1本だけ説明を付け、ほかは日付と題だけ。
- 押せる行は、触る前から押せると分かるようにする。別のページへ行く行は右端に ▶、ページの中へ動く行は ▼ をいつも出す（`ink.css`）。その場で開く行は、左の ▶ が ▼ に変わる。マウスを乗せたときだけの印は、スマホで見えない。
- 画面の下に固定するものは `env(safe-area-inset-bottom)` を足す（iPhone のホームバーを避ける）。
- シールは製品ごとの色の、ぷっくりした粒にする（色は `src/sticker-list.ts` の `TINTS`）。白フチと白黒の組み合わせ、回って飛び散る動きには戻さない。参考にした動画に近くなりすぎるため。
- YouTube は、絵を押したあとに初めて読み込む（`public/site/shell.js` の `data-film`）。押す前は Google と通信しない。
- シールは文字に重ねない。本文の1行は、全角で50字まで。

## 目次

- h2 が3つ以上あり、かつ3画面より長いページに付ける。短いページには付けない。記事は h2 が3つ以上なら付ける。
- 項目名は見出しと同じ文にする。長すぎるときだけ `data-toc="短い名前"` を h2 に書く。
- 文章のページ（記事・製品ページ・規約）は `Toc`。大きな見出しで区切るページ（ポートフォリオ・Enludus について）は `PageIndex`。
- 手書きのページは `<div class="with-toc"><nav data-toc></nav>…</div>` と書けば、ビルドが h2 から作る。

## 画面に残すもの

| | 広い画面 | 狭い画面 |
|---|---|---|
| ヘッダー | 常に残す | 読み進めると隠れ、少し戻すと出る（900px 以下） |
| 目次 | 本文の横に残し、いまの節を示す（1081px 以上） | 本文の上に置き、残さない。戻すと「目次」ボタンが出る |
| ポートフォリオなどの目次 | 目次が見えなくなったら右端に見出しタブ（1181px 以上） | 同じ「目次」ボタン |

- 初めて来た人へのアクセス解析の確認（`public/site/analytics.js`）は、答えるまで下に出す。答えたあとの入口はフッターの「アクセス解析設定」。
- ほかのものは固定しない。
- 固定ヘッダーの分は `html` の `scroll-padding-top` で一度だけ空ける。見出しごとに `scroll-margin-top` を書かない。

## 参考にしたもの

- 目次を付ける長さ: [USWDS In-page navigation](https://designsystem.digital.gov/components/in-page-navigation/)、[NN/g Table of Contents](https://www.nngroup.com/articles/table-of-contents/)
- 固定ヘッダー: [NN/g Sticky Headers](https://www.nngroup.com/articles/sticky-headers/)
- 固定表示で隠さない: [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- パンくず: [NN/g Breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/)、[Google BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb)
- 言語ごとのURL: [Google 多言語サイト](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)

## 共有カード

- カードは全ページにある。ビルドが描くので、画像を手で作らない。製品のページは、`<title>` の「名前 — ひとこと」がそのまま題と説明になる。
- 製品のページは製品の色と画面3枚、記事は紙の色と製品のシール、規約などは題だけ。ポートフォリオは、最初の画面と同じ開いた黒い本。
- 左下は空ける。X がそこにサイト名や題を重ねるため。
