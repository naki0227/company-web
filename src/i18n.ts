import type { ProductId } from "./products";

export type Lang = "en" | "ja";

/** The pages that exist in both languages: Japanese at the root, English under /en. Nobody is
    sent to a language by their browser; the switch in the header leads to the other one. */
export const ROUTES = {
  home: { ja: "/", en: "/en" },
  products: { ja: "/products", en: "/en/products" },
  portfolio: { ja: "/portfolio", en: "/en/portfolio" },
  works: { ja: "/portfolio/works", en: "/en/portfolio/works" },
  experience: { ja: "/portfolio/experience", en: "/en/portfolio/experience" },
  learning: { ja: "/portfolio/learning", en: "/en/portfolio/learning" },
  about: { ja: "/about", en: "/en/about" },
  contact: { ja: "/contact", en: "/en/contact" },
  quick: { ja: "/quick", en: "/en/quick" },
} as const satisfies Record<string, Record<Lang, string>>;

/** The header and footer (src/shell.tsx), on every page. */
export const SHELL = {
  ja: {
    home: "Enludus トップページ",
    menu: "メニュー",
    menuLabel: "メインメニュー",
    footerLabel: "フッター",
    langLabel: "表示言語",
    products: "製品",
    blog: "ブログ",
    portfolio: "ポートフォリオ",
    about: "Enludus について",
    contact: "お問い合わせ",
    quick: "リンクまとめ",
    privacy: "プライバシーポリシー",
    analytics: "アクセス解析設定",
    toc: "目次",
    onPage: "このページの中",
    skip: "本文へ移動",
  },
  en: {
    home: "Enludus home",
    menu: "Menu",
    menuLabel: "Primary",
    footerLabel: "Footer",
    langLabel: "Language",
    products: "Products",
    blog: "Blog",
    portfolio: "Portfolio",
    about: "About Enludus",
    contact: "Contact",
    quick: "All links",
    privacy: "Privacy",
    analytics: "Analytics settings",
    toc: "Contents",
    onPage: "On this page",
    skip: "Skip to content",
  },
} as const;

export type Product = {
  id: ProductId;
  name: string;
  headline: string;
  /** Where it runs and what it costs, in one line. */
  meta: string;
  /** What the front screen shows. */
  alt: string;
  links: { label: string; href: string }[];
};

const en = {
  hero: {
    title: "Things to get excited about.",
    lead: "Enludus is one person making apps and games. Some take the strain out of something tiring, or make it more fun to do. Some are simply there to play.",
  },
  products: {
    label: "Products",
    all: "All products",
    items: [
      {
        id: "studyreel",
        name: "StudyReel",
        headline: "Put the phone on the desk. Your study session becomes a time-lapse.",
        meta: "iOS 18.0+, iPhone and iPad. Free, with an optional StudyReel Pro.",
        alt: "StudyReel home: days left until the goal, and study sessions by date",
        links: [
          { label: "App Store", href: "https://apps.apple.com/jp/app/studyreel/id6756177589" },
        ],
      },
      {
        id: "usefulmap",
        name: "Useful Map",
        headline: "Walk, train or car — decide before you open directions.",
        meta: "iOS 17+, iPhone and iPad. Free.",
        alt: "Useful Map: a route from Ochanomizu to Tokyo split into walking and train segments",
        links: [
          { label: "App Store", href: "https://apps.apple.com/jp/app/useful-map-%E7%B5%8C%E8%B7%AF%E6%AF%94%E8%BC%83/id6801771854" },
        ],
      },
      {
        id: "career",
        name: "job match",
        headline: "Read job posts against what you actually care about.",
        meta: "Runs in the browser. Sign in with Google.",
        alt: "job match result for a sample company: 5 matches, 1 difference, 2 unknowns",
        links: [{ label: "Open job match", href: "https://career.enludus.com" }],
      },
      {
        id: "logiscore",
        name: "Logiscore",
        headline: "Play a file out loud. Record it on another device. Get the exact file back.",
        meta: "Runs in the browser. Nothing is uploaded.",
        alt: "Logiscore on a phone: the steps for sending data as sound, and source code",
        links: [
          { label: "Try Logiscore", href: "https://logiscore.enludus.com" },
          { label: "Source", href: "https://github.com/naki0227/logiscore" },
        ],
      },
      {
        id: "minesweeper",
        name: "Gojuon Minesweeper",
        headline: "Minesweeper on the kana chart. Read the numbers, guess the word.",
        meta: "Runs in the browser and on iOS. For two, or on your own.",
        alt: "Gojuon Minesweeper: choosing a genre before a match",
        links: [
          { label: "Play on the web", href: "https://minesweeper.enludus.com" },
          { label: "App Store", href: "https://apps.apple.com/jp/app/id6819539119" },
        ],
      },
      {
        id: "asobi",
        name: "Asobi Yokocho",
        headline: "A row of little stalls, each one a game you can play right away.",
        meta: "Runs in the browser. No sign-in, nothing to install.",
        alt: "Nigiri stacking: ten pieces of sushi stacked straight on a plate, under swinging chopsticks",
        links: [
          { label: "Play at asobi.enludus.com", href: "https://asobi.enludus.com" },
        ],
      },
    ] as Product[],
  },
  decisions: {
    label: "Decisions we keep making",
    items: [
      {
        title: "Make the heavy part optional.",
        body: "StudyReel can record you, but it never has to. The camera is a choice; the timer works on its own.",
      },
      {
        title: "Keep data where it is.",
        body: "Logiscore encodes, encrypts and decodes in the browser. There is no server that could see the file.",
      },
      {
        title: "Don't rebuild what already works.",
        body: "Useful Map answers “which way?” and leaves step-by-step transit to Google Maps.",
      },
    ],
  },
  journal: {
    label: "From the blog",
    all: "All posts",
    note: "Posts are written in Japanese.",
  },
  company: {
    label: "About Enludus",
    lead: "One person's trade name, for making things to get excited about.",
    more: "Name and reasons",
  },
  facts: {
    label: "Business details",
    rows: [
      { name: "Name", value: "Enludus (trade name)" },
      { name: "Run by", value: "Ibuki Nagase, sole proprietor" },
      { name: "Work", value: "Planning, building and running iOS apps and web services" },
      { name: "Contact", value: "contact@enludus.com" },
    ],
  },
  contact: {
    label: "Contact",
    lead: "Questions about a product, bug reports, or work together — all by email.",
  },
};

export type Copy = typeof en;

const ja: Copy = {
  hero: {
    title: "ワクワクを\nつくる。",
    lead: "しんどいことが楽になったり、もっと楽しくなったり、ただ夢中で遊べたり。そんなアプリやゲームを、個人でつくっています。",
  },
  products: {
    label: "製品",
    all: "製品をすべて見る",
    items: [
      {
        id: "studyreel",
        name: "StudyReel",
        headline: "机にスマホを置くだけで、勉強した時間がタイムラプスになる。",
        meta: "iPhone・iPad（iOS 18.0 以降）。無料、StudyReel Pro は月額・年額。",
        alt: "StudyReel のホーム画面。目標の日までの日数と、日付ごとに並ぶ勉強の写真",
        links: [{ label: "App Store", href: "https://apps.apple.com/jp/app/studyreel/id6756177589" }],
      },
      {
        id: "usefulmap",
        name: "Useful Map",
        headline: "歩くか、電車か、車か。経路を開く前に決められる。",
        meta: "iPhone・iPad（iOS 17 以降）。無料。",
        alt: "Useful Map の画面。御茶ノ水駅から東京駅までを徒歩と電車の区間に分けて表示",
        links: [
          { label: "App Store", href: "https://apps.apple.com/jp/app/useful-map-%E7%B5%8C%E8%B7%AF%E6%AF%94%E8%BC%83/id6801771854" },
        ],
      },
      {
        id: "career",
        name: "job match",
        headline: "求人票を、自分が大事にしたいことと並べて読む。",
        meta: "ブラウザで使えます（Google でログイン）。",
        alt: "job match の分析結果画面（サンプル企業）。近い 5、相違 1、不明 2",
        links: [{ label: "job match を開く", href: "https://career.enludus.com" }],
      },
      {
        id: "logiscore",
        name: "Logiscore",
        headline: "ファイルを音で鳴らして、別の端末で録音すると、元のファイルに戻る。",
        meta: "ブラウザで使えます。ファイルはどこにも送りません。",
        alt: "スマホで開いた Logiscore。音にして送る手順と、ソースコードの入力欄",
        links: [
          { label: "Logiscore を試す", href: "https://logiscore.enludus.com" },
          { label: "ソースコード", href: "https://github.com/naki0227/logiscore" },
        ],
      },
      {
        id: "minesweeper",
        name: "五十音マインスイーパー",
        headline: "五十音表でマインスイーパー。数字を読んで、ことばを当てる。",
        meta: "ブラウザと iOS で遊べます。2人でも、ひとりでも。",
        alt: "五十音マインスイーパーの画面。対戦前にジャンルを選ぶ",
        links: [
          { label: "Web で遊ぶ", href: "https://minesweeper.enludus.com" },
          { label: "App Store", href: "https://apps.apple.com/jp/app/id6819539119" },
        ],
      },
      {
        id: "asobi",
        name: "あそび横丁",
        headline: "屋台が並ぶ横丁で、すぐ遊べるミニゲームを。",
        meta: "ブラウザですぐ遊べます。ログインもインストールもいりません。",
        alt: "にぎり積みのプレイ画面。揺れる箸の下で、皿の上にお寿司が10貫まっすぐ積み上がっている",
        links: [
          { label: "asobi.enludus.com で遊ぶ", href: "https://asobi.enludus.com" },
        ],
      },
    ],
  },
  decisions: {
    label: "いつも決めていること",
    items: [
      {
        title: "重い機能は、使わなくてもいいようにする。",
        body: "StudyReel は撮影できますが、撮影しなくても使えます。カメラは選べる機能で、タイマーだけでも成り立ちます。",
      },
      {
        title: "データは、手元から出さない。",
        body: "Logiscore は変換も暗号化も復元も、ブラウザの中で行います。ファイルを見られるサーバーが、そもそもありません。",
      },
      {
        title: "すでに良いものは、作り直さない。",
        body: "Useful Map が答えるのは「どう行くか」まで。乗り換えの細かい案内は Google マップに任せています。",
      },
    ],
  },
  journal: {
    label: "ブログ",
    all: "記事一覧",
    note: "",
  },
  company: {
    label: "Enludus について",
    lead: "ワクワクをつくるための、個人の屋号です。",
    more: "理由と名前の由来",
  },
  facts: {
    label: "運営者情報",
    rows: [
      { name: "屋号", value: "Enludus" },
      { name: "運営", value: "長瀬 唯楓（個人事業主）" },
      { name: "事業内容", value: "iOS アプリ・Web サービスの企画、開発、運営" },
      { name: "連絡先", value: "contact@enludus.com" },
    ],
  },
  contact: {
    label: "お問い合わせ",
    lead: "製品についてのご質問、不具合のご報告、お仕事のご相談は、メールでお送りください。",
  },
};

export const copy: Record<Lang, Copy> = { en, ja };
