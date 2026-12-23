import { ArrowUpRight, Info, Link2 } from "lucide-react";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { TagList } from "@/components/ui/Tag";
import type { Project, ProjectLink } from "@/content/types";
import { cn } from "@/lib/utils";

type Tone = "accent" | "cyan";

/** Clear label on every mocked visual so nothing reads as a real screenshot. */
export function IllustrativeNotice({ children, tone = "accent" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.08em]",
        tone === "accent" ? "border-accent/35 bg-bg/80 text-accent-soft" : "border-cyan/35 bg-bg/80 text-cyan",
      )}
    >
      <Info aria-hidden="true" className="size-3.5" />
      {children}
    </p>
  );
}

function ExternalLink({ link, label, icon }: { link: ProjectLink; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={link.url!}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:border-accent/70"
    >
      {icon}
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/**
 * Renders only verified links. Unverified placeholders stay in
 * src/content/projects.ts (flagged for the owner) and are never shown.
 */
export function ProjectLinks({ project }: { project: Project }) {
  const { repository, live } = project.links;
  const showRepo = repository.verified && repository.url;
  const showLive = live.verified && live.url;
  if (!showRepo && !showLive) return null;
  return (
    <div className="flex flex-wrap gap-2.5">
      {showRepo ? <ExternalLink link={repository} label="Code" icon={<GitHubIcon className="size-4" />} /> : null}
      {showLive ? <ExternalLink link={live} label="Live" icon={<Link2 aria-hidden="true" className="size-4" />} /> : null}
    </div>
  );
}

/** Compact stack tags shown up front on each project. */
export function StackTags({ project, tone }: { project: Project; tone?: "default" | Tone }) {
  return <TagList items={project.stack} tone={tone} />;
}

function Contributions({ project, tone }: { project: Project; tone: Tone }) {
  return (
    <div>
      <h3 className="text-label text-muted">My contributions</h3>
      <ol className="mt-5 grid gap-4">
        {project.contributions.map((item, i) => (
          <li key={item} className="grid grid-cols-[2rem_1fr] gap-3">
            <span className={cn("pt-0.5 font-mono text-xs tabular", tone === "accent" ? "text-accent-soft" : "text-cyan")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-ink/90">{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Features({ project }: { project: Project }) {
  return (
    <div>
      <h3 className="text-label text-muted">Key features</h3>
      <ul className="mt-5 grid gap-2.5">
        {project.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-muted">
            <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-line-strong" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Full project details, shown only inside the project dialog: overview,
 * scope, an optional extra (e.g. the RAG pipeline), contributions, features
 * and verified links.
 */
export function ProjectDetailsBody({ project, tone = "accent", extra }: { project: Project; tone?: Tone; extra?: React.ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h3 className="text-label text-muted">Overview</h3>
        <p className="mt-4 text-lead text-ink/90">{project.overview}</p>
        {project.scopeNote ? (
          <p className="mt-6 flex gap-3 rounded-[var(--radius-md)] border border-accent/30 bg-accent/[0.07] p-4 text-sm text-ink/90">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-soft" />
            <span>
              <strong className="font-semibold text-ink">Scope: my contributions only.</strong> {project.scopeNote}
            </span>
          </p>
        ) : null}
        <div className="mt-6">
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:col-span-7">
        <Contributions project={project} tone={tone} />
        <Features project={project} />
      </div>
      {extra ? <div className="lg:col-span-12">{extra}</div> : null}
    </div>
  );
}
