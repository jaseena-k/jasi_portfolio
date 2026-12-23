/**
 * Content types. Every user-facing fact on the site is declared in
 * `src/content/*` against these types, so content stays in one place and
 * the unit tests can check it against the CV.
 */

export type SectionId =
  | "home"
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "approach"
  | "education"
  | "contact";

export interface NavItem {
  id: SectionId;
  label: string;
}

/**
 * An external link whose exact URL has not been confirmed by the site owner.
 * `verified: false` links still render, but are flagged in config and README.
 */
export interface ExternalProfile {
  id: "github" | "linkedin";
  label: string;
  username: string;
  url: string;
  /** Set to true once the owner confirms the URL resolves to their profile. */
  verified: boolean;
}

export interface ProjectLink {
  /** null until a verified URL exists. The UI never renders an unverified URL as a link. */
  url: string | null;
  verified: boolean;
  /** Shown in place of the link while unverified. */
  placeholder: string;
}

export interface TimelineDetail {
  label: string;
  text: string;
}

export interface ExperienceHighlight {
  id: string;
  title: string;
  summary: string;
  /** The original CV bullet, kept verbatim in meaning. */
  statement: string;
  details: TimelineDetail[];
  tags: string[];
}

export interface ExperienceRole {
  id: string;
  role: string;
  company: string;
  location: string;
  /** ISO year-month, used for <time> and structured data. */
  start: string;
  end: string | null;
  periodLabel: string;
  current: boolean;
  highlights: ExperienceHighlight[];
}

export interface TechItem {
  name: string;
  /** Sub-services, e.g. GCP → Cloud Run. */
  services?: string[];
}

export type EcosystemCategoryId = "frontend" | "backend" | "data" | "ai" | "cloud" | "tools";

export interface EcosystemCategory {
  id: EcosystemCategoryId;
  index: string;
  label: string;
  shortLabel: string;
  description: string;
  items: TechItem[];
}

export interface EcosystemLink {
  from: EcosystemCategoryId;
  to: EcosystemCategoryId;
  label: string;
}

export type ProjectStatus = "shipped-work" | "in-development" | "contribution";

export interface PipelineStage {
  id: string;
  label: string;
  description: string;
}

export interface Project {
  id: "contextify" | "repo-quest" | "salonee";
  index: string;
  name: string;
  categories: string[];
  tagline: string;
  overview: string;
  status: ProjectStatus;
  statusLabel: string;
  stack: string[];
  contributions: string[];
  features: string[];
  /** Required for projects where the owner only contributed part of the work. */
  scopeNote?: string;
  links: { repository: ProjectLink; live: ProjectLink };
  previewNotice: string;
}

export interface ApproachArea {
  id: "full-stack" | "ai-engineering" | "cloud";
  index: string;
  title: string;
  summary: string;
  capabilities: string[];
  tools: string[];
}

export interface EducationEntry {
  institution: string;
  credential: string;
  startYear: number;
  endYear: number;
}

export interface AboutBlock {
  index: string;
  title: string;
  body: string;
}
