export type Project = {
  name: string;
  year: string;
  accent: string;
  img: string;
  description: string;
  features: string[];
  tags: string[];
  github: string;
  live: string;
};


const glyph = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const ICON_LLM = glyph(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='#10a37f'><path d='M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z'/></svg>`
);
const ICON_RAG = glyph(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#a855f7' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='12' height='15' rx='1.5'/><line x1='6' y1='7' x2='12' y2='7'/><line x1='6' y1='11' x2='10' y2='11'/><circle cx='17' cy='16' r='3.2'/><line x1='19.3' y1='18.3' x2='22' y2='21'/></svg>`
);
const ICON_VECTORDB = glyph(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#14b8a6' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><ellipse cx='12' cy='5' rx='8' ry='3'/><path d='M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5'/><path d='M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3'/></svg>`
);


const officialLogo = (slug: string, hex: string) => `https://cdn.simpleicons.org/${slug}/${hex}`;

export const TECH_MAP: Record<string, { color: string; logo: string; logoLight?: string }> = {
  "React.js":      { color: "#61DAFB", logo: officialLogo("react", "61DAFB") },
  "Next.js":       { color: "#ffffff", logo: officialLogo("nextdotjs", "ffffff"), logoLight: officialLogo("nextdotjs", "000000") },
  "Node.js":       { color: "#339933", logo: officialLogo("nodedotjs", "339933") },
  "Express.js":    { color: "#ffffff", logo: officialLogo("express", "ffffff"), logoLight: officialLogo("express", "000000") },
  "FastAPI":       { color: "#009688", logo: officialLogo("fastapi", "009688") },
  "MongoDB":       { color: "#47A248", logo: officialLogo("mongodb", "47A248") },
  "TypeScript":    { color: "#3178C6", logo: officialLogo("typescript", "3178C6") },
  "JavaScript":    { color: "#F7DF1E", logo: officialLogo("javascript", "F7DF1E") },
  "Tailwind CSS":  { color: "#38BDF8", logo: officialLogo("tailwindcss", "38BDF8") },
  "Redux":         { color: "#764ABC", logo: officialLogo("redux", "764ABC") },
  "LangChain":     { color: "#1C3C3C", logo: officialLogo("langchain", "3AAFA9") },
  "LangGraph":     { color: "#1C3C3C", logo: officialLogo("langchain", "3AAFA9") },
  "Python":        { color: "#3776AB", logo: officialLogo("python", "3776AB") },
  "Vercel":        { color: "#ffffff", logo: officialLogo("vercel", "ffffff"), logoLight: officialLogo("vercel", "000000") },
  "YouTube API":   { color: "#FF0000", logo: officialLogo("youtube", "FF0000") },
  "Chart.js":      { color: "#FF6384", logo: officialLogo("chartdotjs", "FF6384") },
  "LLM APIs":      { color: "#10a37f", logo: ICON_LLM },
  "OpenAI API":    { color: "#10a37f", logo: officialLogo("openai", "10a37f") },
  "RAG":           { color: "#a855f7", logo: ICON_RAG },
  "Vector DB":     { color: "#14b8a6", logo: ICON_VECTORDB },
  "JWT":           { color: "#d63aff", logo: officialLogo("jsonwebtokens", "d63aff") },
  "shadcn/ui":     { color: "#e4e4e7", logo: officialLogo("shadcnui", "e4e4e7"), logoLight: officialLogo("shadcnui", "27272a") },
  "Framer Motion": { color: "#bb4af8", logo: officialLogo("framer", "bb4af8") },
};

export const PROJECTS: Project[] = [
  {
    name: "FlowForge",
    year: "2026",
    accent: "#34d399",
    img: "/flowforge-preview.png",
    description: "Multi-agent workflow platform that automates business operations, with human approvals and resumable checkpoints.",
    features: [
      "Specialized LangGraph agents coordinate structured, multi-step business workflows",
      "Human approval gates pause sensitive actions until a person signs off",
      "PostgreSQL checkpoints let a workflow resume exactly where it stopped",
      "MCP integrations connect the agents to external business tools",
      "Retries, circuit breakers, JWT auth and audit logs keep every run safe and observable",
    ],
    tags: ["Python", "FastAPI", "LangGraph", "PostgreSQL", "pgvector", "React", "TypeScript", "MCP", "Redis Streams", "Kafka", "Docker"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "I.Vision",
    year: "2026",
    accent: "#06b6d4",
    img: "/ivision-preview.png",
    description: "A personal AI assistant that answers from your own documents, with every answer grounded in the sources it retrieved.",
    features: [
      "Retrieval-augmented generation grounds every answer in your own ingested documents",
      "FastAPI backend with a LangChain pipeline for retrieval and generation",
      "Type-safe Next.js chat that streams each answer as it is written",
      "Conversation stays scoped to the material it was given",
    ],
    tags: ["Next.js", "TypeScript", "FastAPI", "LangChain", "RAG", "LLM APIs"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "QueryPilot",
    year: "2026",
    accent: "#38bdf8",
    img: "/querypilot-preview.png",
    description: "Turns plain-English questions into validated SQL, runs it safely, and explains the results in clear, simple language.",
    features: [
      "Converts natural-language questions into SQL with a generate, run and correct loop",
      "SQLGlot validates every query before it touches the database",
      "Read-only safeguards and encrypted credentials protect connected data sources",
      "Human review lets you edit the SQL before it runs",
      "Connects to PostgreSQL, MySQL and DuckDB with streamed FastAPI responses",
    ],
    tags: ["Python", "FastAPI", "LangGraph", "PostgreSQL", "MySQL", "DuckDB", "SQLGlot", "Next.js", "TypeScript", "Tailwind CSS", "Docker"],
    github: "https://github.com/shreyabaid007/text-to-sql-agent",
    live: "",
  },
  {
    name: "Portfolio Website",
    year: "2025",
    accent: "#6366f1",
    img: "/portfolio-preview.png",
    description: "A personal developer portfolio with live GitHub and LeetCode stats, an animated project showcase and a theme-aware sky, built on Next.js 15 and React 19.",
    features: [
      "Live GitHub contributions, repository stars and LeetCode stats, with heatmaps you can scroll",
      "Project cards that open into a full view with a smooth open and close animation",
      "Skill board with physics-driven falling icons and a certifications showcase",
      "Dark mode with white sparkles and shooting stars, light mode with a drifting cloud sky",
      "Footer with an animated pen signature, a rotating quote board and a snowfall effect",
    ],
    tags: ["Next.js", "React", "TypeScript", "Framer Motion", "Vercel"],
    github: "https://github.com/Ithakur2327",
    live: "https://ithakur.vercel.app",
  },
  {
    name: "HealthnexAI",
    year: "2025",
    accent: "#10b981",
    img: "/healthnex-preview.png",
    description: "Turns lifestyle and family history into a personalised risk score, paired with an AI assistant that suggests prevention plans.",
    features: [
      "Lifestyle and family-history intake feeding a personalized risk score",
      "NexAI assistant generates prevention plans powered by LLM APIs",
      "Interactive charts tracking health metrics over time",
      "Full-stack MERN architecture with a Tailwind CSS interface",
    ],
    tags: ["React.js", "Node.js", "Express.js", "MongoDB", "LLM APIs", "Tailwind CSS"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "FinLedgerAI",
    year: "2025",
    accent: "#f59e0b",
    img: "/finledger-preview.png",
    description: "A personal finance assistant that categorises transactions with AI, flags unusual spending and shows clear budget trends.",
    features: [
      "Automatic transaction categorization via the OpenAI API",
      "Anomaly detection surfaces unusual spending patterns",
      "Weekly budget insights with Chart.js trend dashboards",
      "Per-category budgets with threshold alerts",
    ],
    tags: ["React.js", "Node.js", "MongoDB", "OpenAI API", "Chart.js"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "SnipixAI",
    year: "2025",
    accent: "#8b5cf6",
    img: "/snipix-preview.png",
    description: "A multimodal retrieval pipeline that searches PDFs, images, text and audio, returning grounded answers with citations.",
    features: [
      "Multimodal ingestion — PDFs, images, text and audio in one pipeline",
      "Chunked embeddings stored in a vector database for semantic search",
      "LangChain-orchestrated retrieval and generation",
      "Sub-200ms query latency at production scale",
    ],
    tags: ["Next.js", "TypeScript", "LangChain", "RAG", "Vector DB", "LLM APIs"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "VidLearn",
    year: "2025",
    accent: "#ef4444",
    img: "/vidlearn-preview.png",
    description: "An AI study companion that turns any YouTube lecture into structured notes, key concepts and quizzes.",
    features: [
      "Transcript extraction straight from a pasted YouTube URL",
      "LLM-generated summaries and structured concept notes",
      "Auto-generated MCQ quizzes with explanations",
      "Built for fast, distraction-free exam revision",
    ],
    tags: ["Next.js", "TypeScript", "YouTube API", "LLM APIs", "Tailwind CSS"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
  {
    name: "TrendCart",
    year: "2024",
    accent: "#ec4899",
    img: "/ecommerce-preview.png",
    description: "A modern fashion e-commerce platform with smart search, filters, a Redux cart and wishlist, and a streamlined checkout.",
    features: [
      "Advanced filtering by brand, price, size and category",
      "Search with autocomplete suggestions",
      "Redux-powered cart and wishlist",
      "Multi-step checkout flow with address and payment pages",
    ],
    tags: ["React.js", "Redux", "Node.js", "MongoDB", "Tailwind CSS"],
    github: "https://github.com/Ithakur2327",
    live: "",
  },
];