import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { SocialIcon } from "@/components/ui/BrandIcons";
import { IndexRail } from "@/components/ui/IndexRail";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { profile, socialProfiles } from "@/content/site";
import { riseIn } from "@/lib/motion";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="section-y relative overflow-hidden border-t border-line">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-[15%] top-[10%] h-[70vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.07),transparent)] blur-2xl" />
      </div>
      <div className="shell">
        <IndexRail index="07" label="Contact" />
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SplitHeading
              as="h2"
              id="contact-heading"
              segments={[{ text: "Have an idea?", breakAfter: true }, { text: "Let’s" }, { text: "engineer", accent: true }, { text: "something meaningful." }]}
              className="text-display-lg text-ink"
            />
            <RevealGroup as="ul" className="mt-8 grid gap-1 border-t border-line">
              <RevealItem as="li" variants={riseIn} className="flex min-h-16 items-center gap-4 border-b border-line py-3">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-accent-soft" />
                <a href={`mailto:${profile.email}`} className="flex min-h-11 min-w-0 flex-1 items-center truncate font-semibold text-ink underline-offset-4 hover:underline">
                  {profile.email}
                </a>
                <CopyEmail email={profile.email} />
              </RevealItem>
              <RevealItem as="li" variants={riseIn} className="flex min-h-16 items-center gap-4 border-b border-line py-3">
                <MapPin aria-hidden="true" className="size-4 shrink-0 text-accent-soft" />
                <span className="text-ink">{profile.location}</span>
              </RevealItem>
            </RevealGroup>
            <Reveal className="mt-8 flex flex-wrap gap-3" delay={0.15}>
              {socialProfiles.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/soc inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/70"
                >
                  <SocialIcon id={social.id} className="size-4" />
                  {social.label}
                  <ArrowUpRight aria-hidden="true" className="size-3.5 text-muted transition-transform group-hover/soc:-translate-y-0.5 group-hover/soc:translate-x-0.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
              <a
                href={profile.resumeRequest.href}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/70"
              >
                <Mail aria-hidden="true" className="size-4" />
                {profile.resumeRequest.label}
                <span className="sr-only">(opens your email app)</span>
              </a>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-6" delay={0.1}>
            <div className="glass rounded-[var(--radius-xl)] p-6 md:p-8">
              <ContactForm email={profile.email} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
