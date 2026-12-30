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
  status: "started" | "in-progress" | "practiced" | "completed";
};

const entries: LearningEntry[] = [
  {
    id: "aws-clf",
    date: "2026-12-30",
    title: { ja: "AWS認定クラウドプラクティショナー", en: "AWS Certified Cloud Practitioner" },
    summary: {
      ja: "Progateの試験対策コースを6/20レッスンまで進めた。クラウドの利点と費用、Well-Architectedの6つの柱、CAFと7Rの移行戦略、責任共有モデル、暗号化・監視・セキュリティサービスを学習。伸縮性をKubernetesのスケーリング、可逆的な変更をGitのコミットに結びつけて整理した。",
      en: "Completed 6 of 20 lessons in Progate’s exam preparation course. Studied cloud benefits and costs, the six Well-Architected pillars, CAF and the 7 Rs of migration, shared responsibility, encryption, monitoring and security services. Connected elasticity to Kubernetes scaling and reversible changes to Git commits.",
    },
    source: { label: { ja: "Progateのコース", en: "Progate course" }, href: "https://progate.com/courses/feature/aws-clf" },
    status: "in-progress",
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
  "in-progress": { ja: "学習中", en: "In progress" },
  practiced: { ja: "実際に検証", en: "Explored" },
  completed: { ja: "学習完了", en: "Completed" },
} as const;
