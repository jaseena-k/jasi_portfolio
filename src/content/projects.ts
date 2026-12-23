import type { PipelineStage, Project, ProjectLink } from "./types";

/**
 * Source: CV, Projects section, plus the portfolio brief.
 * No repository or live URLs have been provided. Every link below is a
 * placeholder and the UI renders it as "pending", never as a clickable link.
 * TODO(owner): add verified URLs and set `verified: true`.
 */
const pendingLink = (placeholder: string): ProjectLink => ({ url: null, verified: false, placeholder });

const ILLUSTRATIVE = "Illustrative preview, not a product screenshot";

export const projects: readonly Project[] = [
  {
    id: "contextify",
    index: "01",
    name: "Contextify",
    categories: ["AI Engineering", "RAG", "Full-Stack"],
    tagline: "Chat with your documents. Every answer links to its source.",
    overview:
      "An AI chat app for documents. Upload PDFs and ask questions. Answers come from your files using retrieval-augmented generation (RAG).",
    status: "shipped-work",
    statusLabel: "Flagship project",
    stack: ["Next.js", "React", "TypeScript", "LangChain", "Pinecone", "Google Cloud Storage", "Docker", "GCP"],
    contributions: [
      "Built a PDF ingestion and retrieval pipeline using LangChain.",
      "Generated text-embedding-3-small embeddings from document chunks and indexed them in Pinecone for context retrieval.",
      "Implemented passage-level citations linking answers to source PDF content.",
      "Engineered responsive frontend workflows with Next.js, React and TypeScript.",
      "Implemented document management, uploads, knowledge base organization and conversational interfaces.",
      "Integrated Google Cloud Storage for file storage.",
    ],
    features: [
      "PDF upload and document management",
      "Knowledge base organization",
      "Conversational AI over uploaded documents",
      "Passage-level citations to source content",
      "File storage on Google Cloud Storage",
    ],
    links: {
      repository: pendingLink("Repository link pending verification"),
      live: pendingLink("Live demo link pending verification"),
    },
    previewNotice: ILLUSTRATIVE,
  },
  {
    id: "repo-quest",
    index: "02",
    name: "Repo Quest",
    categories: ["AI Engineering", "Developer Tools"],
    tagline: "Explore any codebase with maps, questions and guided quests.",
    overview:
      "A tool that explains GitHub repositories with interactive maps and architecture insights.",
    status: "in-development",
    statusLabel: "Under development",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "AI", "Vector Search"],
    contributions: [
      "Developing GitHub repository analysis with interactive repository maps and architectural insights.",
      "Building codebase indexing and vector retrieval for contextual questions about repository files.",
      "Designing quest-based navigation that guides users through codebase structure.",
    ],
    features: [
      "Interactive repository maps",
      "Structured architectural insights",
      "Contextual Q&A over repository files",
      "Quest-based codebase navigation",
    ],
    links: {
      repository: pendingLink("Repository link pending verification"),
      live: pendingLink("Not yet released"),
    },
    previewNotice: "Illustrative concept with a sample repository, under development",
  },
  {
    id: "salonee",
    index: "03",
    name: "Salonee",
    categories: ["Mobile", "Real-Time Notifications"],
    tagline: "New booking alerts and profile management in the salon owner app.",
    overview:
      "Salonee has a React Native app for salon owners. I worked on two parts of it.",
    status: "contribution",
    statusLabel: "Contribution",
    stack: ["React Native", "Firebase", "PostgreSQL"],
    contributions: [
      "Integrated Firebase Cloud Messaging into the React Native owner app to notify salon owners of new bookings.",
      "Implemented salon profile management screens so owners can maintain their salon information in the app.",
    ],
    features: ["New booking push notifications", "Salon profile management screens"],
    scopeNote:
      "Salonee is a larger platform. Only my parts of its owner app are shown here.",
    links: {
      repository: pendingLink("Private platform, no public repository"),
      live: pendingLink("Store link pending verification"),
    },
    previewNotice: ILLUSTRATIVE,
  },
];

/** Contextify’s retrieval-augmented generation pipeline, in order (from the brief). */
export const contextifyPipeline: readonly PipelineStage[] = [
  { id: "upload", label: "PDF Upload", description: "Documents are uploaded and stored in Google Cloud Storage." },
  { id: "extract", label: "Text Extraction", description: "Text is extracted from each uploaded PDF." },
  { id: "chunk", label: "Chunking", description: "The extracted text is split into chunks ready for embedding." },
  {
    id: "embed",
    label: "Embedding Generation",
    description: "Each chunk is embedded with text-embedding-3-small.",
  },
  { id: "index", label: "Pinecone Vector Index", description: "The embeddings are indexed in Pinecone." },
  {
    id: "retrieve",
    label: "Similarity Retrieval",
    description: "A question retrieves the most relevant chunks as context.",
  },
  { id: "respond", label: "LLM Response", description: "The language model answers from the retrieved context." },
  {
    id: "cite",
    label: "Passage-Level Citations",
    description: "The answer links back to the exact source passages in the PDF.",
  },
];

export function getProject(id: Project["id"]): Project {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`[content] Unknown project "${id}"`);
  return project;
}
