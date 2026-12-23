import type { AboutBlock } from "./types";

/**
 * About copy. Every statement is derived from the CV or the brief:
 * no invented background, hobbies or interests. Review before publishing.
 */
export const aboutBlocks: readonly AboutBlock[] = [
  {
    index: "01",
    title: "Engineering journey",
    body: "I studied Dialysis Technology at Jain University (2020–2023). Since October 2025, I’ve been a Junior Software Engineer at Mentrex.",
  },
  {
    index: "02",
    title: "AI meets full-stack",
    body: "I enjoy building AI features end to end, from document processing and vector search to the screen people use.",
  },
  {
    index: "03",
    title: "How I build",
    body: "AI answers should show their sources. Releases should be automated. And the interface matters as much as the code.",
  },
  {
    index: "04",
    title: "Now at Mentrex",
    body: "I build AI document chat with Next.js, LangChain and Pinecone, automate deployments with Docker, GCP and GitHub Actions, and build React Native screens for salon owners.",
  },
];
