"use client";

import { ArrowUpRight, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { getLenis } from "@/components/providers/SmoothScroll";
import { Tag } from "@/components/ui/Tag";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { EASE_OUT_EXPO, riseIn, staggerChildren, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CardVisual } from "./CardVisuals";
import { ContextifyPipeline } from "./ContextifyPipeline";
import { ContextifyPreview } from "./ContextifyPreview";
import { ProjectDetailsBody, StackTags } from "./ProjectParts";
import { RepoQuestExplorer } from "./RepoQuestExplorer";
import { SaloneePhones } from "./SaloneePhones";

const subscribeNever = () => () => {};

const MORPH = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;
const VISIBLE_TAGS = 4;

function StatusChip({ project }: { project: Project }) {
  if (project.status === "in-development") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-2.5 py-0.5 text-label text-warning">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-warning" />
        {project.statusLabel}
      </span>
    );
  }
  return <span className="rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 text-label text-accent-soft">{project.statusLabel}</span>;
}

function ProjectCard({ project, onOpen }: { project: Project; onOpen: (id: Project["id"], trigger: HTMLButtonElement) => void }) {
  const extra = project.stack.length - VISIBLE_TAGS;
  return (
    <motion.article
      layoutId={`project-${project.id}`}
      transition={MORPH}
      variants={riseIn}
      data-reveal=""
      className="group/card relative flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface/70 transition-[border-color,box-shadow,translate] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-accent/45 hover:shadow-[0_30px_60px_-30px_rgba(255,255,255,0.2)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-[radial-gradient(80%_70%_at_50%_100%,rgba(255,255,255,0.07),transparent_70%),var(--color-bg)]">
        <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-[1.03]">
          <CardVisual id={project.id} />
        </div>
        <span className="absolute right-3 top-3 rounded-full border border-line-strong bg-bg/85 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-muted">
          Illustrative
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-label text-muted">
            {project.index} · {project.categories[0]}
          </span>
          <StatusChip project={project} />
        </div>
        <motion.h3 layoutId={`project-title-${project.id}`} transition={MORPH} className="mt-4 font-display text-[clamp(1.8rem,2.4vw,2.25rem)] uppercase leading-none text-ink">
          {project.name}
        </motion.h3>
        <p className="mt-3 text-muted">{project.tagline}</p>
        {project.scopeNote ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Info aria-hidden="true" className="size-4 shrink-0 text-accent-soft" />
            My contributions within a larger platform
          </p>
        ) : null}
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {project.stack.slice(0, VISIBLE_TAGS).map((t) => (
            <li key={t}>
              <Tag>{t}</Tag>
            </li>
          ))}
          {extra > 0 ? (
            <li>
              <Tag>+{extra}</Tag>
            </li>
          ) : null}
        </ul>
        <div className="mt-auto pt-6">
          {/* Stretched button: the whole card opens the details, and it stays one keyboard stop. */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => onOpen(project.id, e.currentTarget)}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink transition-colors after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] hover:text-accent-soft"
          >
            View details{" "}
            <span className="sr-only">about {project.name}</span>
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function DialogPreview({ project }: { project: Project }) {
  if (project.id === "contextify") return <ContextifyPreview />;
  if (project.id === "repo-quest") return <RepoQuestExplorer />;
  return <SaloneePhones />;
}

function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `project-dialog-title-${project.id}`;
  const tone = project.id === "repo-quest" ? "cyan" : "accent";

  // Focus, Escape and a focus trap.
  useEffect(() => {
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
      />
      {/* The dialog scrolls natively (data-lenis-prevent) while the page is locked. */}
      <div className="fixed inset-0 z-[81] overflow-y-auto overscroll-contain px-3 py-6 sm:px-6 md:py-10" data-lenis-prevent onClick={onClose}>
        <motion.div
          ref={dialogRef}
          layoutId={`project-${project.id}`}
          transition={MORPH}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(e) => e.stopPropagation()}
          className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-surface shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)]"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.name} details`}
            className="absolute right-4 top-4 z-10 inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-bg/90 text-ink transition-colors hover:border-accent/70"
          >
            <X aria-hidden="true" className="size-5" />
          </button>

          <div className="p-5 sm:p-8 md:p-10">
            <div className="flex flex-wrap items-center gap-3 pr-14">
              <span className="text-label text-muted">
                {project.index} · {project.categories.join(" / ")}
              </span>
              <StatusChip project={project} />
            </div>
            <motion.h2 id={titleId} layoutId={`project-title-${project.id}`} transition={MORPH} className="mt-4 font-display text-[clamp(2.2rem,4vw,3.25rem)] uppercase leading-none text-ink">
              {project.name}
            </motion.h2>

            {/* Body fades in once the card has morphed into place. */}
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE_OUT_EXPO, delay: 0.22 }}>
              <p className="mt-3 max-w-2xl text-lead text-ink/90">{project.tagline}</p>
              <div className="mt-5">
                <StackTags project={project} tone={tone} />
              </div>

              <div className="mt-8">
                <DialogPreview project={project} />
              </div>

              <div className="mt-10 border-t border-line pt-8">
                <ProjectDetailsBody project={project} tone={tone} extra={project.id === "contextify" ? <ContextifyPipeline /> : undefined} />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </>
  );
}

/** Three project cards on one screen; each opens a full details dialog with a shared-element morph. */
export function ProjectsGrid() {
  const [openId, setOpenId] = useState<Project["id"] | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const open = projects.find((p) => p.id === openId) ?? null;
  // document.body only exists in the browser; null during SSR.
  const portalTarget = useSyncExternalStore(subscribeNever, () => document.body, () => null);

  const onOpen = useCallback((id: Project["id"], trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setOpenId(id);
  }, []);

  const onClose = useCallback(() => {
    setOpenId(null);
    // Return focus to the card that opened the dialog.
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }, []);

  // Lock the page behind the dialog (smooth scroll paused, native scroll blocked).
  useEffect(() => {
    if (!openId) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    getLenis()?.stop();
    return () => {
      root.style.overflow = previous;
      getLenis()?.start();
    };
  }, [openId]);

  return (
    <>
      <motion.ul
        className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        variants={staggerChildren(0.12)}
      >
        {projects.map((project) => (
          <li key={project.id} className={cn("min-w-0", project.id === "salonee" && "md:col-span-2 lg:col-span-1")}>
            <ProjectCard project={project} onOpen={onOpen} />
          </li>
        ))}
      </motion.ul>
      {/* Portalled to <body> so it sits above the fixed nav (main is its own stacking context). */}
      {portalTarget
        ? createPortal(<AnimatePresence>{open ? <ProjectDialog key={open.id} project={open} onClose={onClose} /> : null}</AnimatePresence>, portalTarget)
        : null}
    </>
  );
}
