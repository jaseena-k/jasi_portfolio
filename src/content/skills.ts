import type { EcosystemCategory, EcosystemLink } from "./types";

/**
 * Source: CV, Skills section. The six categories follow the brief's
 * Technology Ecosystem grouping; the languages sit at the centre as the core
 * shared by every layer. No proficiency levels, by design.
 */
export const ecosystemCore = {
  id: "languages",
  label: "Languages",
  items: ["JavaScript", "TypeScript", "Python"],
} as const;

export const ecosystem: readonly EcosystemCategory[] = [
  {
    id: "frontend",
    index: "01",
    label: "Frontend",
    shortLabel: "Frontend",
    description: "Web and mobile interfaces.",
    items: [
      { name: "React.js" },
      { name: "Next.js" },
      { name: "React Native" },
      { name: "Tailwind CSS" },
      { name: "shadcn/ui" },
    ],
  },
  {
    id: "backend",
    index: "02",
    label: "Backend",
    shortLabel: "Backend",
    description: "Servers, APIs and real-time features.",
    items: [{ name: "Node.js" }, { name: "Express.js" }, { name: "Socket.IO" }],
  },
  {
    id: "data",
    index: "03",
    label: "Database & Vector Search",
    shortLabel: "Data & Vectors",
    description: "SQL, NoSQL and vector databases.",
    items: [
      { name: "PostgreSQL" },
      { name: "MongoDB" },
      { name: "Firebase" },
      { name: "Prisma" },
      { name: "Pinecone" },
    ],
  },
  {
    id: "ai",
    index: "04",
    label: "AI & LLM",
    shortLabel: "AI & LLM",
    description: "AI models and the frameworks around them.",
    items: [{ name: "Azure OpenAI" }, { name: "LangChain" }, { name: "LangGraph" }, { name: "MAF" }],
  },
  {
    id: "cloud",
    index: "05",
    label: "Cloud & DevOps",
    shortLabel: "Cloud & DevOps",
    description: "Containers, cloud, edge and monitoring.",
    items: [
      { name: "Docker" },
      { name: "GCP", services: ["Cloud Run", "VM Instances", "Cloud Storage"] },
      { name: "AWS", services: ["EC2", "ECS", "S3", "Bedrock"] },
      { name: "Nginx" },
      { name: "Cloudflare" },
      { name: "OpenTelemetry" },
    ],
  },
  {
    id: "tools",
    index: "06",
    label: "Dev Tools",
    shortLabel: "Dev Tools",
    description: "Version control, API testing, media and error tracking.",
    items: [{ name: "Git" }, { name: "Postman" }, { name: "ImageKit" }, { name: "Sentry" }],
  },
];

/** How the layers relate. Labels describe the relationship, not a specific project. */
export const ecosystemLinks: readonly EcosystemLink[] = [
  { from: "frontend", to: "backend", label: "API integration" },
  { from: "frontend", to: "ai", label: "Conversational interfaces" },
  { from: "backend", to: "data", label: "Persistence & queries" },
  { from: "backend", to: "ai", label: "LLM orchestration" },
  { from: "ai", to: "data", label: "Embeddings & retrieval" },
  { from: "cloud", to: "backend", label: "Containers & deployment" },
  { from: "cloud", to: "frontend", label: "Hosting & delivery" },
  { from: "tools", to: "cloud", label: "Source control to CI/CD" },
  { from: "tools", to: "backend", label: "API testing & monitoring" },
];

export function getConnections(id: EcosystemCategory["id"]) {
  return ecosystemLinks
    .filter((link) => link.from === id || link.to === id)
    .map((link) => ({
      peer: link.from === id ? link.to : link.from,
      label: link.label,
    }));
}
