import type { ExternalProfile, NavItem } from "./types";

/**
 * Single source of truth for profile, contact and social details.
 * Source: Jaseena_CV (latest version, December 2026) and the portfolio brief.
 */
const EMAIL = "jaseenajas596@gmail.com";

export const profile = {
  name: "Jaseena K",
  initials: "JK",
  role: "Junior Software Engineer",
  location: "Calicut, Kerala, India",
  /** Current position, shown as the hero status line. */
  currentPosition: { title: "Junior Software Engineer", company: "Mentrex" },
  headline: {
    lead: "Engineering",
    accent: "Intelligent",
    tail: "Experiences.",
  },
  subheadline: "Full-Stack Development. AI Engineering. Creative Solutions.",
  intro:
    "I’m a Junior Software Engineer who builds intelligent apps and modern web experiences. I work across frontend, backend, AI and cloud, and I especially enjoy building practical AI products.",
  email: EMAIL,
  /**
   * Privacy: no phone number and no downloadable CV are published (the CV contains the phone number).
   * Visitors request the resume by email instead.
   */
  resumeRequest: {
    href: `mailto:${EMAIL}?subject=${encodeURIComponent("Resume request")}`,
    label: "Request Resume",
  },
  portrait: {
    /** Served from /public for structured data and Open Graph. */
    publicPath: "/images/jaseena-k-portrait.jpg",
    alt: "Jaseena K, Junior Software Engineer",
    width: 1108,
    height: 1420,
  },
} as const;

/**
 * Social profiles. Only the usernames were provided. The URLs below follow
 * each platform's standard profile pattern and are NOT yet confirmed.
 * TODO(owner): open each URL, confirm it is the right profile, then set `verified: true`.
 */
export const socialProfiles: readonly ExternalProfile[] = [
  {
    id: "github",
    label: "GitHub",
    username: "jaseena-k",
    url: "https://github.com/jaseena-k",
    verified: false,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    username: "jaseena-k",
    url: "https://www.linkedin.com/in/jaseena-k",
    verified: false,
  },
];

export const navItems: readonly NavItem[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

export const seo = {
  title: `${profile.name} | ${profile.role}`,
  description:
    "Jaseena K is a Junior Software Engineer in Calicut, Kerala, India, building AI-powered applications, full-stack systems and modern digital experiences with Next.js, React, LangChain, Pinecone and cloud infrastructure.",
  keywords: [
    "Jaseena K",
    "Junior Software Engineer",
    "Full-Stack Developer",
    "AI Engineering",
    "Generative AI",
    "RAG",
    "Next.js",
    "React",
    "LangChain",
    "Pinecone",
    "Calicut",
    "Kerala",
  ],
} as const;

/**
 * Resolves the canonical site URL. Set NEXT_PUBLIC_SITE_URL in production;
 * the localhost fallback keeps development and tests working.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      console.warn(`[config] NEXT_PUBLIC_SITE_URL is not a valid URL: "${raw}". Falling back to localhost.`);
    }
  }
  return "http://localhost:3000";
}

export function getSocial(id: ExternalProfile["id"]): ExternalProfile {
  const found = socialProfiles.find((s) => s.id === id);
  if (!found) throw new Error(`[config] Missing social profile "${id}" in src/content/site.ts`);
  return found;
}
