// Facts shown on /portfolio. Keep this to things that are public and true;
// the source of most of it is naki0227/portfolio (content/*.ts).

export const person = {
  latinFirst: "IBUKI",
  latinLast: "NAGASE",
  name: "長瀬 唯楓",
  role: "Enludus 代表 / ソフトウェアエンジニア",
  /** One entry per line in the hero. */
  school: ["大阪電気通信大学 総合情報学部", "デジタルゲーム学科・2028年3月 卒業予定"],
  lead: "「これ、本当はもっと楽なはず」と感じたことを、アプリや Web サービスにしています。軸はバックエンドで、Web・iOS・AI も使います。",
  email: "contact@enludus.com",
  links: [
    { label: "GitHub", href: "https://github.com/naki0227" },
    { label: "Zenn", href: "https://zenn.dev/ibukinagase" },
    { label: "Enludus", href: "/ja" },
  ],
};

export type Work = {
  name: string;
  category: string;
  status: string;
  /** Not released yet: the status pill is drawn as an outline. */
  wip?: boolean;
  /** One sentence, always visible on the row — it has to say what the product is. */
  summary: string;
  problem: string;
  approach: string;
  learning?: string;
  stack: string[];
  links: { label: string; href: string }[];
  /** Screenshot under /img/products (`<base>-<width>.webp`), shown when the row is opened. */
  shot?: { base: string; widths: number[]; ratio: number; alt: string; shape: "phone" | "screen" };
};

export const works: Work[] = [
  {
    name: "StudyReel",
    category: "iOS / Learning",
    status: "App Store で公開中",
    summary: "勉強した時間を、その様子のタイムラプスと一緒に残す iOS アプリ。",
    problem:
      "塾講師をしていたとき、生徒から「家で勉強したことを、親に伝えられない」と相談されました。「2 時間やった」という数字だけでは、どう取り組んだかまでは伝わりません。",
    approach:
      "机に置いたスマホで一定の間隔で撮影し、タイムラプスにまとめます。ずっと録画するよりバッテリーが持ち、短い時間で見返せるからです。撮りたくない日は、タイマーだけでも使えます。公開後は、目標と D-day、1 週間の Vlog、iCloud バックアップ、勉強仲間などを足してきました。",
    learning:
      "画面の自動ロックや表示モードによって動きが変わることは、実際に使ってもらって初めて分かりました。いまは端末の設定ごとに確認項目を決めて、出す前に試しています。撮影中の休憩ボタンや教科の切り替えは、レビューでもらった要望から作りました。",
    stack: ["Swift", "SwiftUI", "SwiftData", "WidgetKit"],
    links: [
      { label: "紹介ページ", href: "/products/studyreel" },
      { label: "App Store", href: "https://apps.apple.com/jp/app/studyreel/id6756177589" },
      { label: "記事", href: "/blog/studyreel-behind" },
    ],
    shot: { base: "/img/products/studyreel-ja", widths: [400, 800], ratio: 869 / 400, alt: "StudyReel のギャラリー画面。勉強の記録が日付ごとに並ぶ", shape: "phone" },
  },
  {
    name: "job match",
    category: "Web / Applied AI",
    status: "Web で公開中",
    summary: "公開されている求人と自分の希望を照らし合わせて、合う所と違う所を見せる Web ツール。",
    problem:
      "求人の書き方は会社ごとにばらばらで、自分に合うかどうかを比べにくいと感じていました。",
    approach:
      "公開情報を同じ項目にそろえてから、希望と「合っている点・違う点・まだ分からない点」に分けて見せます。AI に任せるのは情報の整理までで、どこを選ぶかは本人が決めます。",
    stack: ["React", "TypeScript", "Hono", "Supabase"],
    links: [
      { label: "紹介ページ", href: "/products/career" },
      { label: "job match を開く", href: "https://career.enludus.com" },
      { label: "記事", href: "/blog/career" },
    ],
    shot: { base: "/img/products/career", widths: [400, 800], ratio: 867 / 400, alt: "job match の分析結果画面（サンプル企業）。近い 5、相違 1、不明 2", shape: "phone" },
  },
  {
    name: "Useful Map",
    category: "iOS / Mobility",
    status: "App Store で公開中",
    summary: "徒歩・電車・車を並べて比べてから、行き方を決められる iOS の地図アプリ。",
    problem:
      "歩くか、電車か、車か。どれが良いかを知るには、経路アプリの表示を何度も切り替える必要がありました。",
    approach:
      "移動手段を 1 つの画面に並べ、ルートはひと目で読める区間に分けて見せます。電車の細かい乗り換えは自分で作らず、Google マップに引き継ぎます。",
    stack: ["Swift", "SwiftUI", "MapKit", "Core Location"],
    links: [
      { label: "紹介ページ", href: "/products/useful-map" },
      {
        label: "App Store",
        href: "https://apps.apple.com/jp/app/useful-map-%E7%B5%8C%E8%B7%AF%E6%AF%94%E8%BC%83/id6801771854",
      },
      { label: "記事", href: "/blog/useful-map" },
    ],
    shot: { base: "/img/products/usefulmap", widths: [400, 800], ratio: 869 / 400, alt: "Useful Map の画面。御茶ノ水駅から東京駅までを徒歩と電車の区間に分けて表示", shape: "phone" },
  },
  {
    name: "Logiscore",
    category: "Rust / WebAssembly",
    status: "Web で公開中",
    summary: "テキストやコードを音楽に変えて、録音した音から元に戻せるブラウザアプリ。",
    problem:
      "ソースコードの構造を、文字で読む以外の形でも味わってみたいと思いました。手元のコードを外に送らないことも条件にしました。",
    approach:
      "変換の中心は Rust で書き、WebAssembly にしてブラウザで動かしています。誤り訂正も、パスワードでの暗号化もブラウザの中で終わります。再生と録音は React 側に分けました。",
    learning:
      "データとして正確なことと、音楽として聴けることの両立が難しい所です。スピーカーから出した音をマイクで録っても元に戻せるように、検証を続けています。",
    stack: ["Rust", "WebAssembly", "React", "Web Audio"],
    links: [
      { label: "紹介ページ", href: "/products/logiscore" },
      { label: "Logiscore を試す", href: "https://logiscore.enludus.com" },
      { label: "GitHub", href: "https://github.com/naki0227/logiscore" },
      { label: "記事", href: "/blog/logiscore-sound" },
    ],
    shot: { base: "/img/products/logiscore", widths: [800, 1440], ratio: 900 / 1440, alt: "Logiscore の画面。左にソースコード、右に生成された楽譜", shape: "screen" },
  },
  {
    name: "五十音マインスイーパー",
    category: "Game / Expo",
    status: "Web と App Store で公開中",
    summary: "五十音表の「地雷」を手がかりに、相手のことばを当てる推理ゲーム。2 人でも、ひとりでも遊べます。",
    problem:
      "マインスイーパーの「数字から推理する」面白さを、1 つの画面を 2 人で囲むことば遊びにしたいと思いました。",
    approach:
      "五十音表がそのまま盤面で、答えに使われている文字が地雷です。オンライン対戦（サーバーは Supabase）、エンドレス、毎朝 7 時の「今日の一問」、ボットとの対戦も、同じルールのコードから作りました。問題は日本語が 1 万 4 千以上、英語が 7,700 以上。Expo を使い、Web と iOS を同じコードから出しています。",
    stack: ["Expo", "React Native", "TypeScript", "Supabase"],
    links: [
      { label: "紹介ページ", href: "/products/gojuon-minesweeper" },
      { label: "Web で遊ぶ", href: "https://minesweeper.enludus.com" },
      { label: "App Store", href: "https://apps.apple.com/jp/app/id6819539119" },
      { label: "記事", href: "/blog/gojuon-minesweeper" },
    ],
    shot: { base: "/img/products/minesweeper", widths: [400, 800], ratio: 867 / 400, alt: "五十音マインスイーパーの画面。対戦前にジャンルを選ぶ", shape: "phone" },
  },
  {
    name: "あそび横丁",
    category: "Web / Game",
    status: "Web で公開中",
    summary: "けん玉や輪投げなどを、ログインもインストールもなしで遊べるブラウザのミニゲーム集。",
    problem:
      "ちょっとした待ち時間にすぐ始められて、何度でもやり直したくなるゲームがほしいと思いました。題材は、日本の遊びや、暮らしの中の小さな動作から選んでいます。",
    approach:
      "ゲームのコードはコーディングエージェントが書きます。自分の担当は、題材を選ぶこと、共通の仕様を書くこと、出す前に何を確かめるかを決めることです。難しさは、ボットに遊ばせて測った成功率で合わせます。記録はサーバーに送らず、ブラウザにだけ残します。",
    learning:
      "速く作れるようになると、「何を確かめるか」を書くことが仕事の中心になりました。直したことは仕様に 1 行ずつ書き足して、次の 1 本にも効くようにしています。",
    stack: ["JavaScript", "three.js", "Rapier", "matter.js"],
    links: [
      { label: "遊ぶ", href: "https://asobi.enludus.com" },
      { label: "記事", href: "/blog/asobi-yokocho" },
      { label: "GitHub", href: "https://github.com/naki0227/mini-game" },
    ],
    shot: { base: "/img/products/asobi-yokocho", widths: [400, 600], ratio: 1140 / 600, alt: "にぎり積みのプレイ画面。揺れる箸の下で、皿の上にお寿司が10貫まっすぐ積み上がっている", shape: "phone" },
  },
  {
    name: "梅田地下ナビ",
    category: "PWA / Navigation",
    status: "開発中",
    wip: true,
    summary: "GPS が届かない梅田の地下街で、目的の出口まで案内する Web アプリ（PWA）。",
    problem:
      "梅田の地下は出口も通路も多くて迷いやすく、GPS もほとんど当てになりません。",
    approach:
      "入った出入口や、近くに見えるお店から現在地を一度だけ推定し、そこから区間ごとに案内します。地図は OpenStreetMap から作ってアプリに入れ、経路探索（Dijkstra 法）も推定も端末の中で計算します。案内中は、進む向きの通路を一人称の絵で見せます。",
    learning:
      "平面の地図では大事な目印が埋もれてしまったので、ラベルの優先順位を決め直し、細かい情報は必要なときだけ出すようにしました。現地での地図の確認と、実機での確認はこれからです。",
    stack: ["React", "Vite", "PWA", "OpenStreetMap"],
    links: [
      { label: "開く", href: "https://umeda.enludus.com" },
      { label: "記事", href: "/blog/umeda-underground-map" },
    ],
    shot: { base: "/img/products/umeda", widths: [400, 600], ratio: 1298 / 600, alt: "梅田地下ナビの案内中の画面。左上に進む向きが上の小さな地図と「77m 左へ」、画面いっぱいに通路の絵と左右の店の看板", shape: "phone" },
  },
];

export const capabilities = [
  {
    label: "Backend",
    title: "あとから直しやすく作る",
    text: "Go と Rust で、API や処理の土台を作ります。エラー・状態・データの境目を先に決めて、変更したときにどこまで影響するかを追えるようにしています。",
  },
  {
    label: "Product",
    title: "困りごとを聞いて決める",
    text: "誰が何に困っているのかを聞いて、作るものと作らないものを分けます。必要な形に合わせて、Web の画面も iOS アプリも作ります。",
  },
  {
    label: "Operations",
    title: "公開したあとも直し続ける",
    text: "テストと CI を用意して、公開後に見つかった不具合や、届いた要望に対応します。AWS と Kubernetes は、学習用の環境を作りながら勉強しています。",
  },
];

export const skills = [
  ["Backend", "Go / Rust", "API の設計と実装、非同期処理、エラーと状態の扱い。Java / Spring Boot も学習と開発で使っています。"],
  ["Web", "TypeScript / React", "Next.js や Vite を使ったアプリ開発。画面と処理を分け、型を端から端までそろえます。"],
  ["Mobile", "Swift / Flutter", "SwiftUI・SwiftData・WidgetKit・MapKit。画面ロックやバッテリーなど、端末側の制約も考えて作ります。"],
  ["Infra", "AWS / Kubernetes / Terraform", "EKS・IAM・OIDC・CI/CD を学習用の環境で構築。Docker と GitHub Actions はふだんから使っています。"],
  ["Data & AI", "PostgreSQL / Python / Wasm", "データの保存、AI の API との連携、端末の中での処理。何をどこで処理するかは、用途ごとに決めます。"],
] as const;

export const about = [
  "バックエンドを中心に、Web・iOS・AI を使ったプロダクトを作っています。主に使うのは Go と Rust ですが、技術は作るものに合わせて選びます。",
  "接客と塾講師の経験から、まず相手の話を聞いて、何に困っているのかを確かめるようにしています。StudyReel も、生徒の相談から始まったアプリです。",
  "いまは API の実装に加えて、AWS や Kubernetes を使った構築と運用も勉強しています。要件の整理から設計まで引っ張れるように、システム全体で分かる範囲を広げているところです。",
];

export const facts = [
  ["University", "大阪電気通信大学", "2024.04 — 2028.03 卒業予定"],
  ["Language", "TOEIC L&R 750", "2026.07"],
  ["Enludus", "個人事業主", "iOS アプリと Web サービスの開発・運営"],
] as const;

export const activities = [
  ["Community", "OECU TECH", "大学で立ち上げた技術コミュニティ。学んだことを持ち寄って、共有できる場を作っています。"],
  ["Work", "USJ / 塾講師", "USJ ではエリアリーダーを経験しました。塾講師のときに受けた相談は、StudyReel を作るきっかけになりました。"],
  ["Outside of code", "ボルダリング", "高校ではクライミング部の部長で、県大会 3 位。登り方を考えながら壁に向かう時間が、いまも好きです。"],
  ["Favorite", "Minecraft", "一番好きなゲームです。自由に考えて、少しずつ形にしていけるところが気に入っています。"],
] as const;

export const marquee = [
  "Go", "Rust", "TypeScript", "React", "Swift", "SwiftUI", "WebAssembly",
  "PostgreSQL", "Supabase", "AWS", "Kubernetes", "Docker",
];
