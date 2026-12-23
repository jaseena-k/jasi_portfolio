import { GraduationCap, Mail } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import { IndexRail } from "@/components/ui/IndexRail";
import { Reveal } from "@/components/ui/Reveal";
import { education } from "@/content/education";
import { profile } from "@/content/site";

export function Education() {
  return (
    <section id="education" aria-labelledby="education-heading" className="relative border-t border-line py-[clamp(3.25rem,5.5vw,4.5rem)]">
      <div className="shell">
        <IndexRail index="06" label="Education" />
        <h2 id="education-heading" className="sr-only">
          Education
        </h2>
        {education.map((entry) => (
          <Reveal key={entry.institution} className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="flex items-center gap-3 text-label text-muted">
                <GraduationCap aria-hidden="true" className="size-4 text-accent-soft" />
                <span className="tabular">
                  <time dateTime={String(entry.startYear)}>{entry.startYear}</time> – <time dateTime={String(entry.endYear)}>{entry.endYear}</time>
                </span>
              </p>
              <h3 className="mt-5 font-display text-[clamp(1.9rem,3vw,2.75rem)] leading-[0.95] tracking-[0.01em] text-ink">
                {entry.institution}
              </h3>
              <p className="mt-4 text-lead text-muted">
                <span className="text-[1.25em] font-semibold text-ink">{entry.credential}</span>
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <a href={profile.resumeRequest.href} className={buttonClasses("secondary")}>
                <Mail aria-hidden="true" className="size-4" />
                {profile.resumeRequest.label}
                <span className="sr-only">(opens your email app)</span>
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
