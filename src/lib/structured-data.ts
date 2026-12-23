import { approachAreas } from "@/content/approach";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { getSiteUrl, profile, seo, socialProfiles } from "@/content/site";

/** schema.org Person for the site owner, including the profile image. */
export function buildPersonJsonLd(siteUrl = getSiteUrl()) {
  const current = experience.find((role) => role.current);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: profile.name,
    jobTitle: profile.role,
    description: seo.description,
    url: siteUrl,
    image: {
      "@type": "ImageObject",
      url: `${siteUrl}${profile.portrait.publicPath}`,
      width: profile.portrait.width,
      height: profile.portrait.height,
      caption: profile.portrait.alt,
    },
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Calicut",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    ...(current
      ? { worksFor: { "@type": "Organization", name: current.company } }
      : {}),
    alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
    sameAs: socialProfiles.map((s) => s.url),
    knowsAbout: approachAreas.flatMap((a) => a.capabilities),
  };
}

/** Serialises JSON-LD safely for inline <script> (escapes `<` per Next.js guidance). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
