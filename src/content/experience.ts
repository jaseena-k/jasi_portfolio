import type { ExperienceRole } from "./types";

/** Source: CV, Experience section. Exactly three highlights; add nothing beyond them. */
export const experience: readonly ExperienceRole[] = [
  {
    id: "mentrex",
    role: "Junior Software Engineer",
    company: "Mentrex",
    location: "Malappuram, Kerala",
    start: "2025-10",
    end: null,
    periodLabel: "October 2025 – Present",
    current: true,
    highlights: [
      {
        id: "ai-chat-workflow",
        title: "Document-based AI chat workflow",
        summary: "Ask questions about uploaded documents, or chat with AI.",
        statement:
          "Implemented a document-based AI chat workflow using Next.js, LangChain and Pinecone, enabling users to query uploaded documents with retrieved context and access general AI conversations.",
        details: [
          { label: "Built", text: "A document-based AI chat workflow." },
          {
            label: "Enables",
            text: "Users query their uploaded documents with retrieved context, and can also hold general AI conversations.",
          },
        ],
        tags: ["Next.js", "LangChain", "Pinecone"],
      },
      {
        id: "build-deploy-automation",
        title: "Build and deployment automation",
        summary: "Automated releases with Docker, GCP and GitHub Actions.",
        statement:
          "Automated application builds and deployments using Docker, GCP and GitHub Actions CI/CD, standardizing deployment workflows and reducing manual release steps.",
        details: [
          { label: "Built", text: "Automated application builds and deployments." },
          { label: "Result", text: "Standardized deployment workflows and fewer manual release steps." },
        ],
        tags: ["Docker", "GCP", "GitHub Actions", "CI/CD"],
      },
      {
        id: "salon-owner-mobile",
        title: "Salon owner mobile interfaces",
        summary: "Mobile screens for salon owners, with booking alerts.",
        statement:
          "Developed React Native interfaces for salon owner operations, integrating Firebase push notifications for new booking alerts and providing salon profile management.",
        details: [
          { label: "Built", text: "React Native interfaces for salon owner operations." },
          {
            label: "Includes",
            text: "Firebase push notifications for new booking alerts, and salon profile management.",
          },
        ],
        tags: ["React Native", "Firebase"],
      },
    ],
  },
];
