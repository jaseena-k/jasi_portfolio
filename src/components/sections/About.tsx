import { Mail } from "lucide-react";
import { buttonClasses } from "@/components/ui/button-styles";
import { EditorialPortrait } from "@/components/ui/Portrait";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { aboutBlocks } from "@/content/about";
import { profile } from "@/content/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="section-y relative">
      <div className="shell">
        <SectionHeader
          index="01"
          label="About"
          headingId="about-heading"
          segments={[{ text: "Where product meets" }, { text: "AI.", accent: true }]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pr-6">
            <div className="lg:sticky lg:top-28">
              <EditorialPortrait className="mx-auto max-w-[26rem] lg:mx-0 lg:max-w-none" />
              <Reveal className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-label text-muted" delay={0.1}>
                <span>{profile.role}</span>
                <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
                <span>{profile.location}</span>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-4">
            <Reveal as="p" className="text-[clamp(1.1rem,1.5vw,1.375rem)] font-semibold leading-[1.5] tracking-[-0.015em] text-ink">
              {profile.intro}
            </Reveal>

            <RevealGroup as="ol" className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-2" stagger={0.1}>
              {aboutBlocks.map((block) => (
                <RevealItem as="li" key={block.index} className="group/about">
                  <div className="flex items-center gap-3 text-label">
                    <span className="text-accent-soft">{block.index}</span>
                    <span aria-hidden="true" className="h-px w-6 bg-line-strong transition-[width] duration-500 group-hover/about:w-12" />
                  </div>
                  <h3 className="mt-4 text-title text-ink">{block.title}</h3>
                  <p className="mt-3 text-muted">{block.body}</p>
                </RevealItem>
              ))}
            </RevealGroup>

            <Reveal className="mt-10 flex flex-wrap items-center gap-4" delay={0.1}>
              <a href={profile.resumeRequest.href} className={buttonClasses("secondary")}>
                <Mail aria-hidden="true" className="size-4" />
                {profile.resumeRequest.label}
                <span className="sr-only">(opens your email app)</span>
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
