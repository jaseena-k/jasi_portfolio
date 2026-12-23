import { ArrowUpRight } from "lucide-react";
import { SocialIcon } from "@/components/ui/BrandIcons";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { navItems, profile, socialProfiles } from "@/content/site";
import { BackToTop } from "./BackToTop";
import { CopyrightYear } from "./CopyrightYear";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line">
      <RevealGroup className="shell grid gap-10 pb-8 pt-12 md:pt-14 lg:grid-cols-12">
        <RevealItem className="lg:col-span-5">
          <a href="#home" className="inline-flex items-center gap-3 rounded-full">
            <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full border border-line-strong font-display text-lg tracking-[0.01em]">
              J<span className="text-[1.12em] text-muted">K</span>
            </span>
            <span className="sr-only">{profile.name}, back to top</span>
          </a>
          <p className="mt-6 max-w-sm text-muted">
            {profile.name}, {profile.role}. Based in {profile.location}.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="group/mail mt-3 inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-ink underline-offset-[6px] hover:underline"
          >
            {profile.email}
            <ArrowUpRight aria-hidden="true" className="size-4 text-accent-soft transition-transform group-hover/mail:-translate-y-0.5 group-hover/mail:translate-x-0.5" />
          </a>
        </RevealItem>

        <RevealItem className="lg:col-span-3">
        <nav aria-label="Footer">
          <p className="text-label text-muted">Navigate</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="inline-flex min-h-10 items-center text-sm text-ink/85 transition-colors hover:text-accent-soft">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        </RevealItem>

        <RevealItem className="lg:col-span-2">
          <p className="text-label text-muted">Connect</p>
          <ul className="mt-3 flex flex-col">
            {socialProfiles.map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2.5 text-sm text-ink/85 transition-colors hover:text-accent-soft"
                >
                  <SocialIcon id={social.id} className="size-4" />
                  {social.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resumeRequest.href} className="inline-flex min-h-10 items-center gap-2.5 text-sm text-ink/85 transition-colors hover:text-accent-soft">
                {profile.resumeRequest.label}
                <span className="sr-only">(opens your email app)</span>
              </a>
            </li>
          </ul>
        </RevealItem>

        <RevealItem className="flex items-start lg:col-span-2 lg:justify-end">
          <BackToTop />
        </RevealItem>
      </RevealGroup>

      {/* Oversized wordmark, cropped by the page edge */}
      <div aria-hidden="true" className="shell pointer-events-none select-none">
        <p className="translate-y-[18%] font-display text-[clamp(4rem,15vw,13rem)] leading-[0.8] tracking-[0.01em] text-transparent [-webkit-text-stroke:1px_rgba(245,245,245,0.14)]">
          Jaseena K
        </p>
      </div>

      <div className="relative border-t border-line bg-bg">
        <div className="shell flex flex-col gap-2 py-6 text-label text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {profile.name}
          </p>
          <p>{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
