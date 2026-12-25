// English version of site/profile.ts for /en/portfolio. Same facts, same order.
import type { Jobs, Work } from "./profile";

export const personEn = {
  name: "Ibuki Nagase",
  role: "Software engineer",
  school: ["Osaka Electro-Communication University", "Dept. of Digital Games, graduating March 2028"],
  lead: "I make things to get excited about. An app that eases something tiring, a tool that makes it more fun, a game: they all start there. Backend is my home ground; I also work across web, iOS and AI.",
};

export const worksEn: Work[] = [
  {
    id: "studyreel",
    name: "StudyReel",
    status: "On the App Store",
    summary: "An iOS app that keeps your study time together with a time-lapse of the session.",
    problem:
      "When I was tutoring, a student told me, “I can't show my parents that I studied at home.” A number like “two hours” doesn't say how the time was spent.",
    approach:
      "The phone sits on the desk, takes a photo at intervals and builds a time-lapse. That is easier on the battery than recording video, and quicker to look back on. On days you'd rather not be filmed, it works as a plain timer. Since launch I've added goals with a D-day, a weekly vlog, iCloud backup and study buddies.",
    learning:
      "Only real use showed me that auto-lock and display modes change how the app behaves, so I now test against a checklist of device settings before each release. The break button and switching subjects mid-session came from App Store reviews.",
    stack: ["Swift", "SwiftUI", "SwiftData", "WidgetKit"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/jp/app/studyreel/id6756177589" },
      { label: "Blog post", href: "/blog/studyreel-behind" },
    ],
    alt: "StudyReel home: days left until the goal, and study sessions by date",
  },
  {
    id: "career",
    name: "job match",
    status: "Live on the web",
    summary: "A web tool that compares public job posts with what you want, and shows what fits and what doesn't.",
    problem: "Every company writes its requirements differently, so it is hard to tell whether a job actually fits you.",
    approach:
      "Public information is put into the same fields for every company, then sorted into what matches, what doesn't, and what the post never says. AI only organises the material; the choice stays with you.",
    stack: ["React", "TypeScript", "Hono", "Supabase"],
    links: [
      { label: "Open job match", href: "https://career.enludus.com" },
      { label: "Blog post", href: "/blog/career" },
    ],
    alt: "job match result for a sample company: 5 matches, 1 difference, 2 unknowns",
  },
  {
    id: "usefulmap",
    name: "Useful Map",
    status: "On the App Store",
    summary: "An iOS map app that puts walking, trains and driving side by side before you pick a route.",
    problem: "Deciding whether to walk, take the train or drive meant switching views in a route app again and again.",
    approach:
      "The options share one screen, and a route is split into segments you can read at a glance. Step-by-step transit is handed to Google Maps instead of being rebuilt.",
    stack: ["Swift", "SwiftUI", "MapKit", "Core Location"],
    links: [
      {
        label: "App Store",
        href: "https://apps.apple.com/jp/app/useful-map-%E7%B5%8C%E8%B7%AF%E6%AF%94%E8%BC%83/id6801771854",
      },
      { label: "Blog post", href: "/blog/useful-map" },
    ],
    alt: "Useful Map: a route from Ochanomizu to Tokyo split into walking and train segments",
  },
  {
    id: "logiscore",
    name: "Logiscore",
    status: "Live on the web",
    summary: "A browser app that turns text or code into music, and a recording of it back into the original.",
    problem:
      "I wanted to experience the structure of source code as something other than text, without sending the code anywhere outside the browser.",
    approach:
      "The conversion engine is Rust compiled to WebAssembly. Error correction and optional password encryption also run in the browser, separate from the React side that plays and records.",
    learning:
      "The hard part is being exact as data while still sounding like music. I keep testing so that a file survives being played from a speaker and picked up by a microphone.",
    stack: ["Rust", "WebAssembly", "React", "Web Audio"],
    links: [
      { label: "Try Logiscore", href: "https://logiscore.enludus.com" },
      { label: "GitHub", href: "https://github.com/naki0227/logiscore" },
      { label: "Blog post", href: "/blog/logiscore-sound" },
    ],
    alt: "Logiscore on a phone: the steps for sending data as sound, and the source input",
  },
  {
    id: "minesweeper",
    name: "Gojuon Minesweeper",
    status: "Web and App Store",
    summary: "A word-guessing game where mines on the kana chart are the clues. For two players, or one.",
    problem: "I wanted the “reason from the numbers” fun of Minesweeper as a word game two people can play around one screen.",
    approach:
      "The kana chart is the board, and the letters in the answer are the mines. Online matches (served by Supabase), Endless, a daily puzzle at 7 every morning and matches against a bot all reuse the same rules code. There are over 14,000 Japanese answers and over 7,700 English ones. Web and iOS come from the same Expo codebase.",
    stack: ["Expo", "React Native", "TypeScript", "Supabase"],
    links: [
      { label: "Play on the web", href: "https://minesweeper.enludus.com" },
      { label: "App Store", href: "https://apps.apple.com/jp/app/id6819539119" },
      { label: "Blog post", href: "/blog/gojuon-minesweeper" },
    ],
    alt: "Gojuon Minesweeper: choosing a genre before a match",
  },
  {
    id: "asobi",
    name: "Asobi Yokocho",
    status: "Live on the web",
    summary: "Browser mini games such as kendama and ring toss, with no sign-in and nothing to install.",
    problem:
      "I wanted small games you can start in a spare minute and want to retry right away, built on Japanese pastimes and small everyday motions.",
    approach:
      "A coding agent writes the game code. My part is choosing the subjects, writing the shared spec and deciding what gets checked before release. Difficulty is tuned to the success rate measured by letting bots play. Records stay in the player's browser.",
    learning:
      "Once building gets fast, writing down what to check becomes the main job. Every fix goes back into the spec as one more line, so it helps the next game too.",
    stack: ["JavaScript", "three.js", "Rapier", "matter.js"],
    links: [
      { label: "Play", href: "https://asobi.enludus.com" },
      { label: "GitHub", href: "https://github.com/naki0227/mini-game" },
    ],
    alt: "Nigiri stack: ten pieces of sushi stacked straight on a plate under swinging chopsticks",
  },
  {
    id: "umeda",
    name: "Umeda Underground Navi",
    status: "In development",
    summary: "A web app (PWA) that guides you to the right exit in Umeda's underground malls, where GPS doesn't reach.",
    problem: "Umeda's underground has many exits and passages and is easy to get lost in, and GPS is barely usable below ground.",
    approach:
      "Estimate your position once, from the entrance you came in by or a shop you can see, then guide you segment by segment. The map is built from OpenStreetMap and shipped with the app; route search (Dijkstra) and the estimate both run on the device. While guiding, a first-person drawing shows the passage ahead.",
    learning:
      "On a flat map the important landmarks got buried, so I reworked the label priorities and show fine detail only when it's needed. Checking the map data on site and testing on real phones are still to do.",
    stack: ["React", "Vite", "PWA", "OpenStreetMap"],
    links: [
      { label: "Open", href: "https://umeda.enludus.com" },
    ],
    alt: "Umeda Underground Navi while guiding: a small heading-up map with “77 m, turn left”, and a full-screen drawing of the passage with shop signs on both sides",
  },
];

export const capabilitiesEn = [
  {
    title: "Easy to change later",
    text: "I build APIs and processing in Go and Rust. Deciding the boundaries for errors, state and data first makes it possible to see how far a change reaches.",
  },
  {
    title: "Listen, then decide",
    text: "I ask who is stuck and on what, then separate what to build from what not to. Depending on what is needed, I build web screens or iOS apps.",
  },
  {
    title: "Keep fixing after release",
    text: "I set up tests and CI, then work through the bugs and requests that arrive after launch. I'm learning AWS and Kubernetes by building practice environments.",
  },
];

export const skillsEn = [
  ["Backend", "Go / Rust", "API design and implementation, async processing, errors and state. Java / Spring Boot for study and projects."],
  ["Web", "TypeScript / React", "Apps with Next.js and Vite, with attention to the UI/logic boundary and consistent types."],
  ["Mobile", "Swift / Flutter", "SwiftUI, SwiftData, WidgetKit and MapKit, designed around device limits such as auto-lock and battery."],
  ["Infra", "AWS / Kubernetes / Terraform", "EKS, IAM, OIDC and CI/CD in a learning environment; Docker and GitHub Actions day to day."],
  ["Data & AI", "PostgreSQL / Python / Wasm", "Persistence, AI APIs and on-device processing, with boundaries chosen per use."],
] as const;

export const aboutEn = [
  "I build products around backend development, using web, iOS and AI. Go and Rust are my main tools, but I choose the technology to fit what needs to exist.",
  "Working in customer service and as a tutor taught me to listen first and understand what is actually in the way. StudyReel itself began with a student asking me for help.",
  "Beyond APIs, I'm learning to build and run systems on AWS and Kubernetes, widening how much of a system I understand so I can lead from requirements through design.",
];

export const jobsEn: Jobs = {
  long: [
    { name: "C Channel", when: "Since March 2026; back in December and working there now", text: "Building web features in TypeScript and React." },
    { name: "Money Forward", when: "April — November 2026", text: "Built APIs in Go for accounting products. I learned to look into the purpose and the surrounding tests first, and to trace what a change affects." },
  ],
  short: [
    { name: "DMM GUILD", when: "September 2026, about two weeks", award: "2nd place overall, TOP Thanks! award, multi-division issue award", text: "Worked on issues in 9 of 10 business divisions, and came to care less about solving them fast than about shipping changes safely." },
    { name: "PLAY", when: "August 2026, three days", award: "Our team's system was chosen out of three", text: "Designed and built a live-streaming platform. It ran a real broadcast without an incident, and showed me why cost and failure need estimating first.", post: "https://zenn.dev/ibukinagase/articles/play_intern_article" },
    { name: "Cybozu", when: "August 2026", text: "The Platform Engineering course: what an app runs on, and the way from build to deployment and monitoring.", post: "https://zenn.dev/ibukinagase/articles/cybozu_pfe_intern" },
    { name: "Works Human Intelligence", when: "June 2026, four days", text: "Analysed how companies can keep track of people's skills, and worked out the requirements." },
  ],
  contract: [],
};

export const factsEn = [
  ["Osaka Electro-Communication University", "2024.04 — 2028.03 (expected)"],
  ["TOEIC L&R 750", "2026.07"],
  ["Sole proprietor", "Building and running iOS apps and web services"],
] as const;

export const activitiesEn = [
  ["OECU TECH", "A tech community I started at my university, where people bring what they've learned and share it."],
  ["Theme park / Tutor", "Area leader at a theme park. Questions from students as a tutor led to learning apps like StudyReel."],
  ["Bouldering", "Captain of my high-school climbing club, 3rd at the prefectural tournament. I still love working out a problem on the wall."],
  ["Minecraft", "My favourite game. I like thinking freely and building things up a little at a time."],
] as const;
