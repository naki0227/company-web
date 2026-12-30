// Public learning records: only add sessions, outcomes and progress that actually happened.
// Keep the short daily record here; longer explanations belong in linked blog posts.
import type { Lang } from "../src/i18n";

type Localized = Record<Lang, string>;
export type LearningEntry = {
  id: string;
  date: string;
  title: Localized;
  summary: Localized;
  source: { label: Localized; href: string };
  status: "started" | "practiced" | "completed";
};

const entries: LearningEntry[] = [
  {
    id: "aws-clf",
    date: "2026-12-30",
    title: { ja: "AWS認定クラウドプラクティショナー", en: "AWS Certified Cloud Practitioner" },
    summary: {
      ja: "Progateの試験対策コースで学習を開始。AWSのサービスやクラウドの基礎を改めて整理する。",
      en: "Started the Progate exam preparation course to review AWS services and cloud fundamentals.",
    },
    source: { label: { ja: "Progateのコース", en: "Progate course" }, href: "https://progate.com/courses/feature/aws-clf" },
    status: "started",
  },
  {
    id: "dns-practice",
    date: "2026-12-30",
    title: { ja: "DNSと名前解決の実測", en: "Exploring DNS resolution" },
    summary: {
      ja: "自身のドメインをPowerShellで調べ、権威DNS・フルリゾルバ、CNAMEフラットニング、Cloudflareのプロキシの違いを確認した。",
      en: "Queried my own domain in PowerShell and explored authoritative DNS, recursive resolvers, CNAME flattening and Cloudflare proxy behavior.",
    },
    source: { label: { ja: "検証と読書の記録", en: "Notes and experiments (Japanese)" }, href: "/blog/dns-reading-notes" },
    status: "practiced",
  },
];

export const learningEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));
export const learningStatus = {
  started: { ja: "学習開始", en: "Started" },
  practiced: { ja: "実際に検証", en: "Explored" },
  completed: { ja: "学習完了", en: "Completed" },
} as const;
