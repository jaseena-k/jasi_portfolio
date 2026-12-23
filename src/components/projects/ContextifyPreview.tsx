"use client";

import { Check, FileText, FolderOpen, LayoutGrid, MessageSquare, Quote, Search, Send, Upload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { TiltCard } from "@/components/ui/TiltCard";
import { useRovingTabs } from "@/components/ui/useRovingTabs";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { IllustrativeNotice } from "./ProjectParts";

const VIEWS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "upload", label: "Upload", icon: Upload },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "citations", label: "Citations", icon: Quote },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

// Sample content for the illustration only.
const SAMPLE_DOCS = ["onboarding-guide.pdf", "api-reference.pdf", "security-policy.pdf", "research-notes.pdf", "release-notes.pdf", "handbook.pdf"];

function Dashboard() {
  return (
    <div className="grid h-full grid-cols-[9.5rem_1fr] gap-4 max-sm:grid-cols-1">
      <aside className="rounded-[var(--radius-md)] border border-line bg-bg/60 p-3 max-sm:hidden">
        <p className="px-2 text-[0.65rem] font-mono uppercase tracking-[0.1em] text-muted">Knowledge bases</p>
        {["Product docs", "Policies", "Research"].map((kb, i) => (
          <p key={kb} className={cn("mt-1.5 flex items-center gap-2 rounded-md px-2 py-1.5 text-xs", i === 0 ? "bg-accent/15 text-ink" : "text-muted")}>
            <FolderOpen aria-hidden="true" className="size-3.5" />
            {kb}
          </p>
        ))}
      </aside>
      <div>
        <div className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-line bg-bg/60 px-3 py-2 text-xs text-muted">
          <Search aria-hidden="true" className="size-3.5" /> Search documents
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {SAMPLE_DOCS.map((doc, i) => (
            <motion.div
              key={doc}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.5, ease: EASE_OUT_EXPO }}
              className="rounded-[var(--radius-sm)] border border-line bg-elevated/70 p-3"
            >
              <FileText aria-hidden="true" className="size-4 text-accent-soft" />
              <p className="mt-6 truncate text-[0.7rem] text-ink">{doc}</p>
              <p className="mt-0.5 font-mono text-[0.6rem] text-muted">Indexed</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UploadView() {
  const files = [
    { name: "onboarding-guide.pdf", stage: "Indexed", pct: 100 },
    { name: "security-policy.pdf", stage: "Embedding chunks…", pct: 72 },
    { name: "handbook.pdf", stage: "Extracting text…", pct: 28 },
  ];
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-1 flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-accent/40 bg-accent/[0.04] p-6 text-center">
        <span className="flex size-11 items-center justify-center rounded-full border border-accent/40 bg-accent/10">
          <Upload aria-hidden="true" className="size-5 text-accent-soft" />
        </span>
        <p className="mt-3 text-sm text-ink">Drop PDFs to add them to this knowledge base</p>
        <p className="mt-1 text-xs text-muted">Stored in Google Cloud Storage, then indexed for retrieval</p>
      </div>
      <ul className="grid gap-2">
        {files.map((f, i) => (
          <li key={f.name} className="rounded-[var(--radius-sm)] border border-line bg-bg/60 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate text-ink">{f.name}</span>
              <span className={cn("flex shrink-0 items-center gap-1 font-mono text-[0.62rem]", f.pct === 100 ? "text-success" : "text-muted")}>
                {f.pct === 100 ? <Check aria-hidden="true" className="size-3" /> : null}
                {f.stage}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full origin-left rounded-full bg-[linear-gradient(90deg,var(--color-accent),var(--color-cyan))]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: f.pct / 100 }}
                transition={{ delay: 0.15 + i * 0.12, duration: 1.1, ease: EASE_OUT_EXPO }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cite({ n, active }: { n: number; active?: boolean }) {
  return (
    <sup
      className={cn(
        "mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded px-1 font-mono text-[0.6rem] not-italic",
        active ? "bg-cyan text-bg" : "bg-accent/25 text-accent-soft",
      )}
    >
      {n}
    </sup>
  );
}

function ChatView() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-hidden">
        <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-elevated px-4 py-2.5 text-xs text-ink">
          What does the onboarding guide say about requesting system access?
        </div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="max-w-[88%] rounded-2xl rounded-bl-md border border-line bg-bg/70 px-4 py-3 text-xs leading-relaxed text-ink/90"
        >
          New team members submit an access request through their manager
          <Cite n={1} />, and requests are reviewed before access is granted
          <Cite n={2} />.
          <span className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[0.6rem] text-muted">onboarding-guide.pdf · p.4</span>
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[0.6rem] text-muted">security-policy.pdf · p.2</span>
          </span>
        </motion.div>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-full border border-line bg-bg/60 py-1.5 pl-4 pr-1.5 text-xs text-muted">
        <span className="flex-1">Ask about your documents…</span>
        <span className="flex size-7 items-center justify-center rounded-full bg-ink text-bg">
          <Send aria-hidden="true" className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function CitationsView() {
  return (
    <div className="grid h-full gap-4 sm:grid-cols-2">
      <div className="rounded-[var(--radius-md)] border border-line bg-bg/60 p-4 text-xs leading-relaxed text-ink/90">
        <p className="mb-2 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted">Answer</p>
        New team members submit an access request through their manager
        <Cite n={1} active />, and requests are reviewed before access is granted
        <Cite n={2} />.
      </div>
      <div className="relative rounded-[var(--radius-md)] border border-cyan/30 bg-bg/60 p-4">
        <p className="flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted">
          <span>onboarding-guide.pdf</span>
          <span>Page 4</span>
        </p>
        <div className="mt-3 space-y-2">
          <span className="block h-1.5 w-11/12 rounded bg-line" />
          <span className="block h-1.5 w-10/12 rounded bg-line" />
          <motion.span
            className="block rounded border border-cyan/50 bg-cyan/10 px-2 py-1.5 text-[0.68rem] leading-snug text-ink"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, repeat: 1, repeatType: "reverse" }}
          >
            “Access requests are raised by your manager on your behalf…”
          </motion.span>
          <span className="block h-1.5 w-9/12 rounded bg-line" />
          <span className="block h-1.5 w-11/12 rounded bg-line" />
        </div>
        <p className="mt-3 font-mono text-[0.6rem] text-cyan">Passage 1 → cited in answer</p>
      </div>
    </div>
  );
}

export function ContextifyPreview() {
  const [view, setView] = useState<ViewId>("chat");
  const baseId = useId();
  const index = VIEWS.findIndex((v) => v.id === view);
  const { onKeyDown, register } = useRovingTabs(VIEWS.length, (i) => setView(VIEWS[i].id));

  return (
    <TiltCard className="w-full">
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-surface shadow-[0_60px_120px_-60px_rgba(255,255,255,0.25)]">
        {/* Window chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg/70 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
          </div>
          <div role="tablist" aria-label="Contextify preview views" className="flex gap-1 rounded-full border border-line bg-surface p-1">
            {VIEWS.map((v, i) => {
              const Icon = v.icon;
              const selected = v.id === view;
              return (
                <button
                  key={v.id}
                  ref={register(i)}
                  role="tab"
                  type="button"
                  id={`${baseId}-${v.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setView(v.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={cn(
                    "relative isolate flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
                    selected ? "text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  {selected ? (
                    <motion.span layoutId={`${baseId}-pill`} className="absolute inset-0 -z-10 rounded-full bg-elevated" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                  ) : null}
                  <Icon aria-hidden="true" className="size-3.5" />
                  <span className="max-sm:sr-only">{v.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden font-mono text-[0.65rem] text-muted md:block" aria-hidden="true">
            contextify / {VIEWS[index].label.toLowerCase()}
          </span>
        </div>

        <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${view}`} className="relative h-[22rem] p-4 sm:h-[24rem] md:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              className="h-full"
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            >
              {view === "dashboard" ? <Dashboard /> : view === "upload" ? <UploadView /> : view === "chat" ? <ChatView /> : <CitationsView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <IllustrativeNotice>Illustrative preview · not a product screenshot</IllustrativeNotice>
      </div>
    </TiltCard>
  );
}
