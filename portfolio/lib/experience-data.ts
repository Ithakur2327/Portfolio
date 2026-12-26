/**
 * Work experience shown in the Experience section (newest / ongoing first).
 * Edit this file to change what appears — no component changes needed.
 */
export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  /** Shown as a small badge next to the role. */
  kind: "Freelance" | "Internship";
  /** e.g. "Fully remote" */
  mode?: string;
  from: string;
  /** "Present" marks the entry as ongoing. */
  to: string;
  /** e.g. "3 months" */
  duration?: string;
  summary: string;
  points: string[];
  stack: string[];
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "freelance",
    role: "Full-Stack Developer",
    company: "Freelance",
    kind: "Freelance",
    from: "Dec 2025",
    to: "Present",
    summary: "Building web apps for clients, from first idea to launch.",
    points: [
      "Next.js and React on the front end, Node.js and MongoDB behind it.",
      "Milestone-based delivery, with clients updated as each part ships.",
    ],
    stack: ["Next.js", "React", "TypeScript", "Node.js", "MongoDB"],
  },
  {
    id: "prepeasy",
    role: "Full-Stack Developer Intern",
    company: "PrepEasy",
    kind: "Internship",
    mode: "Fully remote",
    from: "Jul 2026",
    to: "Oct 2026",
    duration: "3 months",
    summary: "Shipped real features across the stack on a fully remote team.",
    points: [
      "React and Next.js screens, with the Node.js APIs behind them.",
      "Reviewed pull requests, fixed bugs and polished each release.",
    ],
    stack: ["React", "Next.js", "Node.js", "REST APIs"],
  },
];