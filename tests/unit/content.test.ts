import { describe, expect, it } from "vitest";
import { aboutBlocks } from "@/content/about";
import { approachAreas } from "@/content/approach";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { contextifyPipeline, projects } from "@/content/projects";
import { navItems, profile, socialProfiles } from "@/content/site";
import { ecosystem, ecosystemCore, ecosystemLinks, getConnections } from "@/content/skills";

/** Skills exactly as listed in the CV (source of truth). */
const CV_SKILLS = [
  "JavaScript", "TypeScript", "Python",
  "React.js", "Next.js", "React Native", "Node.js", "Express.js", "Socket.IO",
  "Tailwind CSS", "shadcn/ui",
  "PostgreSQL", "MongoDB", "Firebase", "Prisma", "Pinecone",
  "Azure OpenAI", "LangChain", "LangGraph", "MAF",
  "Docker", "GCP", "AWS", "Nginx", "Cloudflare", "OpenTelemetry",
  "Git", "Postman", "ImageKit", "Sentry",
];

describe("profile config", () => {
  it("matches the CV identity and contact details", () => {
    expect(profile.name).toBe("Jaseena K");
    expect(profile.role).toBe("Junior Software Engineer");
    expect(profile.location).toBe("Calicut, Kerala, India");
    expect(profile.email).toBe("jaseenajas596@gmail.com");
    // Privacy: no phone number and no downloadable CV are published; resumes are requested by email.
    expect("phone" in profile).toBe(false);
    expect("cv" in profile).toBe(false);
    expect(JSON.stringify(profile)).not.toMatch(/7025935597|tel:/);
    expect(profile.resumeRequest.href).toBe("mailto:jaseenajas596@gmail.com?subject=Resume%20request");
  });

  it("uses the brief's headline and subheadline", () => {
    const { lead, accent, tail } = profile.headline;
    expect(`${lead} ${accent} ${tail}`).toBe("Engineering Intelligent Experiences.");
    expect(profile.subheadline).toBe("Full-Stack Development. AI Engineering. Creative Solutions.");
  });

  it("has descriptive portrait alt text and real dimensions", () => {
    expect(profile.portrait.alt).toBe("Jaseena K, Junior Software Engineer");
    expect(profile.portrait.width).toBe(1108);
    expect(profile.portrait.height).toBe(1420);
  });

  it("builds social URLs only from the given usernames and flags them unverified", () => {
    expect(socialProfiles.map((s) => s.id)).toEqual(["github", "linkedin"]);
    for (const social of socialProfiles) {
      expect(social.username).toBe("jaseena-k");
      expect(social.url.endsWith(`/${social.username}`)).toBe(true);
      expect(social.verified).toBe(false);
    }
  });

  it("navigation follows the brief's order", () => {
    expect(navItems.map((n) => n.label)).toEqual(["Home", "About", "Skills", "Experience", "Projects", "Contact"]);
  });
});

describe("experience", () => {
  it("contains exactly the one CV role with exactly three highlights", () => {
    expect(experience).toHaveLength(1);
    const [role] = experience;
    expect(role.company).toBe("Mentrex");
    expect(role.location).toBe("Malappuram, Kerala");
    expect(role.start).toBe("2025-10");
    expect(role.end).toBeNull();
    expect(role.highlights).toHaveLength(3);
  });

  it("keeps each highlight anchored to its CV statement", () => {
    const statements = experience[0].highlights.map((h) => h.statement);
    expect(statements[0]).toMatch(/Next\.js, LangChain and Pinecone/);
    expect(statements[1]).toMatch(/Docker, GCP and GitHub Actions CI\/CD/);
    expect(statements[2]).toMatch(/React Native.*Firebase push notifications/);
  });
});

describe("skills ecosystem", () => {
  const listed = [...ecosystemCore.items, ...ecosystem.flatMap((c) => c.items.map((i) => i.name))];

  it("includes every CV skill exactly once and nothing else", () => {
    expect([...listed].sort()).toEqual([...CV_SKILLS].sort());
  });

  it("keeps GCP and AWS services from the CV", () => {
    const cloud = ecosystem.find((c) => c.id === "cloud")!;
    expect(cloud.items.find((i) => i.name === "GCP")?.services).toEqual(["Cloud Run", "VM Instances", "Cloud Storage"]);
    expect(cloud.items.find((i) => i.name === "AWS")?.services).toEqual(["EC2", "ECS", "S3", "Bedrock"]);
  });

  it("uses the six brief categories", () => {
    expect(ecosystem.map((c) => c.label)).toEqual([
      "Frontend",
      "Backend",
      "Database & Vector Search",
      "AI & LLM",
      "Cloud & DevOps",
      "Dev Tools",
    ]);
  });

  it("only links existing categories and every category has a connection", () => {
    const ids = new Set(ecosystem.map((c) => c.id));
    for (const link of ecosystemLinks) {
      expect(ids.has(link.from)).toBe(true);
      expect(ids.has(link.to)).toBe(true);
    }
    for (const c of ecosystem) expect(getConnections(c.id).length).toBeGreaterThan(0);
  });
});

describe("no fabricated proficiency", () => {
  it("never encodes skill levels or percentages in content", () => {
    const blob = JSON.stringify({ ecosystem, approachAreas, projects, experience, aboutBlocks }).toLowerCase();
    expect(blob).not.toMatch(/proficien|skill level|expert|\d+\s?%/);
  });
});

describe("projects", () => {
  it("lists the three projects with Contextify as the flagship", () => {
    expect(projects.map((p) => p.id)).toEqual(["contextify", "repo-quest", "salonee"]);
    expect(projects[0].statusLabel).toMatch(/flagship/i);
  });

  it("marks Repo Quest as under development", () => {
    const rq = projects.find((p) => p.id === "repo-quest")!;
    expect(rq.status).toBe("in-development");
    expect(rq.statusLabel).toBe("Under development");
  });

  it("scopes Salonee to the owner's contributions within a larger platform", () => {
    const salonee = projects.find((p) => p.id === "salonee")!;
    expect(salonee.status).toBe("contribution");
    expect(salonee.scopeNote).toMatch(/larger platform/i);
    expect(salonee.contributions).toHaveLength(2);
  });

  it("never ships an unverified link as a URL", () => {
    for (const p of projects) {
      for (const link of Object.values(p.links)) {
        if (!link.verified) expect(link.url).toBeNull();
        expect(link.placeholder.length).toBeGreaterThan(0);
      }
    }
  });

  it("labels every preview as illustrative", () => {
    for (const p of projects) expect(p.previewNotice.toLowerCase()).toContain("illustrative");
  });

  it("keeps the Contextify pipeline in the brief's order", () => {
    expect(contextifyPipeline.map((s) => s.label)).toEqual([
      "PDF Upload",
      "Text Extraction",
      "Chunking",
      "Embedding Generation",
      "Pinecone Vector Index",
      "Similarity Retrieval",
      "LLM Response",
      "Passage-Level Citations",
    ]);
  });

  it("lists Contextify's six CV contributions", () => {
    expect(projects[0].contributions).toHaveLength(6);
    expect(projects[0].contributions.join(" ")).toMatch(/text-embedding-3-small/);
  });
});

describe("education", () => {
  it("matches the CV", () => {
    expect(education).toEqual([
      { institution: "Jain University", credential: "Diploma in Dialysis Technology", startYear: 2020, endYear: 2023 },
    ]);
  });
});
