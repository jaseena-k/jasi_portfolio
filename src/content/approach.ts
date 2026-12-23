import type { ApproachArea } from "./types";

/** Source: the brief’s Engineering Approach areas. Tools are drawn only from the CV skills. */
export const approachAreas: readonly ApproachArea[] = [
  {
    id: "full-stack",
    index: "A",
    title: "Full-Stack",
    summary: "Frontend, APIs and data, built as one system.",
    capabilities: ["Web applications", "API integration", "Database-driven applications", "Application architecture"],
    tools: ["Next.js", "React.js", "Node.js", "Express.js", "PostgreSQL", "Prisma"],
  },
  {
    id: "ai-engineering",
    index: "B",
    title: "AI Engineering",
    summary: "AI answers based on real documents, with sources.",
    capabilities: [
      "Retrieval-augmented generation (RAG)",
      "Vector search",
      "LLM integration",
      "Context-aware applications",
      "Document processing",
    ],
    tools: ["LangChain", "LangGraph", "Pinecone", "Azure OpenAI"],
  },
  {
    id: "cloud",
    index: "C",
    title: "Cloud & Infrastructure",
    summary: "Automated releases from code to production, with monitoring.",
    capabilities: ["Docker", "CI/CD", "GCP and AWS", "Monitoring", "Deployment"],
    tools: ["Docker", "GitHub Actions", "GCP Cloud Run", "AWS ECS", "OpenTelemetry", "Sentry"],
  },
];
