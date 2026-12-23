import { MapPin } from "lucide-react";
import { ExperienceTimeline } from "@/components/experience/ExperienceTimeline";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="section-y relative border-t border-line">
      <div className="shell">
        <SectionHeader
          index="03"
          label="Experience"
          headingId="experience-heading"
          segments={[{ text: "Engineering," }, { text: "in practice.", accent: true }]}
        />

        {experience.map((role) => (
          <div key={role.id} className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <Reveal className="lg:sticky lg:top-28">
                <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface/70 p-7 md:p-8">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.11),transparent)]" />
                  {role.current ? (
                    <p className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-label text-success">
                      <span className="relative flex size-1.5" aria-hidden="true">
                        <span className="pulse-ring absolute inset-0 rounded-full bg-success" />
                        <span className="relative size-1.5 rounded-full bg-success" />
                      </span>
                      Current role
                    </p>
                  ) : null}
                  <h3 className="mt-6 font-display text-[clamp(1.75rem,2.5vw,2.25rem)] leading-none tracking-[0.01em] text-ink">
                    {role.company}
                  </h3>
                  <p className="mt-3 text-lg text-ink">{role.role}</p>
                  <dl className="mt-8 grid gap-4 border-t border-line pt-6 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-label text-muted">Period</dt>
                      <dd className="text-ink">
                        <time dateTime={role.start}>{role.periodLabel}</time>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-label text-muted">Location</dt>
                      <dd className="flex items-center gap-1.5 text-ink">
                        <MapPin aria-hidden="true" className="size-3.5 text-accent-soft" />
                        {role.location}
                      </dd>
                    </div>
                  </dl>
                </div>
              </Reveal>
            </div>
            <div className="lg:col-span-8 lg:pl-6">
              <ExperienceTimeline highlights={role.highlights} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
