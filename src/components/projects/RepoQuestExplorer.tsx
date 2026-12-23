"use client";

import { Check, ChevronRight, FileCode, Flag, Folder, FolderOpen, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { IllustrativeNotice } from "./ProjectParts";

/* Everything below describes a fictional sample repository used to illustrate the concept. */
type ModuleId = "app" | "api" | "services" | "db" | "search";

const MODULES: Record<ModuleId, { label: string; x: number; y: number }> = {
  app: { label: "app/", x: 70, y: 40 },
  api: { label: "api/", x: 200, y: 40 },
  services: { label: "services/", x: 200, y: 140 },
  db: { label: "db/", x: 330, y: 100 },
  search: { label: "search/", x: 330, y: 180 },
};

const EDGES: Array<[ModuleId, ModuleId]> = [
  ["app", "api"],
  ["api", "services"],
  ["services", "db"],
  ["services", "search"],
  ["app", "services"],
];

interface SampleFile {
  path: string;
  module: ModuleId;
  question: string;
  answer: string;
}

const TREE: Array<{ folder: string; files: SampleFile[] }> = [
  {
    folder: "app",
    files: [
      { path: "app/page.tsx", module: "app", question: "Where does the UI start?", answer: "The landing route renders the repository picker and hands off to the API layer." },
    ],
  },
  {
    folder: "api",
    files: [
      { path: "api/routes.ts", module: "api", question: "How do requests reach the services?", answer: "Route handlers validate input, then call the service layer for each request." },
    ],
  },
  {
    folder: "services",
    files: [
      { path: "services/indexer.ts", module: "services", question: "What gets indexed?", answer: "Files are chunked and embedded, then written to the search index for retrieval." },
    ],
  },
  {
    folder: "db",
    files: [{ path: "db/schema.prisma", module: "db", question: "Where is data modelled?", answer: "The Prisma schema defines repositories, files and their relations in PostgreSQL." }],
  },
];

const QUESTS = ["Find the entry point", "Trace a request", "Locate the data layer"];

function connected(module: ModuleId) {
  return new Set(EDGES.filter(([a, b]) => a === module || b === module).flatMap(([a, b]) => [a, b]));
}

export function RepoQuestExplorer() {
  const [file, setFile] = useState<SampleFile>(TREE[0].files[0]);
  const [open, setOpen] = useState<Record<string, boolean>>({ app: true, api: true, services: true, db: false });
  const [quest, setQuest] = useState(1);
  const lit = connected(file.module);

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-cyan/20 bg-[#0f0f11] shadow-[0_60px_120px_-60px_rgba(161,161,170,0.27)]">
      {/* Blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(161,161,170,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(161,161,170,0.04)_1px,transparent_1px)] bg-[size:24px_24px]"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-cyan/15 px-4 py-3 font-mono text-[0.68rem] text-muted">
        <span>
          <span className="text-cyan">sample-repo</span> / main
        </span>
        <span className="flex items-center gap-2">
          Quest {quest + 1}/{QUESTS.length}
          <span className="flex gap-1" aria-hidden="true">
            {QUESTS.map((q, i) => (
              <span key={q} className={cn("h-1 w-6 rounded-full transition-colors duration-500", i <= quest ? "bg-cyan" : "bg-line-strong")} />
            ))}
          </span>
        </span>
      </div>

      <div className="relative grid md:grid-cols-[13rem_1fr]">
        {/* File tree */}
        <nav aria-label="Sample repository files" className="border-b border-cyan/15 p-3 md:border-b-0 md:border-r">
          <ul className="space-y-0.5 font-mono text-[0.72rem]">
            {TREE.map((node) => {
              const isOpen = open[node.folder];
              return (
                <li key={node.folder}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen((o) => ({ ...o, [node.folder]: !o[node.folder] }))}
                    className="flex min-h-9 w-full items-center gap-1.5 rounded-md px-2 text-left text-muted transition-colors hover:bg-cyan/5 hover:text-ink"
                  >
                    <ChevronRight aria-hidden="true" className={cn("size-3 transition-transform", isOpen && "rotate-90")} />
                    {isOpen ? <FolderOpen aria-hidden="true" className="size-3.5 text-cyan" /> : <Folder aria-hidden="true" className="size-3.5" />}
                    {node.folder}/
                  </button>
                  {isOpen ? (
                    <ul className="ml-5 border-l border-cyan/15 pl-2">
                      {node.files.map((f) => {
                        const active = f.path === file.path;
                        return (
                          <li key={f.path}>
                            <button
                              type="button"
                              aria-pressed={active}
                              onClick={() => setFile(f)}
                              className={cn(
                                "flex min-h-9 w-full items-center gap-1.5 rounded-md px-2 text-left transition-colors",
                                active ? "bg-cyan/12 text-ink" : "text-muted hover:bg-cyan/5 hover:text-ink",
                              )}
                            >
                              <FileCode aria-hidden="true" className={cn("size-3.5", active && "text-cyan")} />
                              {f.path.split("/")[1]}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4">
          {/* Architecture map */}
          <svg viewBox="0 0 400 220" className="h-auto w-full" role="img" aria-label={`Architecture map of the sample repository, highlighting ${MODULES[file.module].label} and its connections`}>
            {EDGES.map(([a, b]) => {
              const on = (a === file.module || b === file.module);
              const A = MODULES[a];
              const B = MODULES[b];
              const d = `M ${A.x} ${A.y} C ${(A.x + B.x) / 2} ${A.y}, ${(A.x + B.x) / 2} ${B.y}, ${B.x} ${B.y}`;
              return (
                <g key={`${a}-${b}`}>
                  <path d={d} fill="none" stroke={on ? "#a1a1aa" : "#2e2e33"} strokeWidth={on ? 1.5 : 1} />
                  {on ? <path d={d} fill="none" stroke="#f4f4f5" strokeWidth={1.5} className="flow-line" /> : null}
                </g>
              );
            })}
            {(Object.keys(MODULES) as ModuleId[]).map((id) => {
              const m = MODULES[id];
              const active = id === file.module;
              const near = lit.has(id);
              return (
                <g key={id} opacity={active || near ? 1 : 0.5} style={{ transition: "opacity 400ms" }}>
                  <rect
                    x={m.x - 40}
                    y={m.y - 14}
                    width={80}
                    height={28}
                    rx={6}
                    fill={active ? "#2a2a2e" : "#141416"}
                    stroke={active ? "#a1a1aa" : near ? "#71717a" : "#2e2e33"}
                  />
                  <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill={active ? "#f4f4f5" : "#a3a3a8"}>
                    {m.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Contextual Q&A */}
          <div className="mt-3 rounded-[var(--radius-md)] border border-cyan/15 bg-bg/70 p-3" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={file.path}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              >
                <p className="font-mono text-[0.68rem] text-cyan">Q · {file.question}</p>
                <p className="mt-1.5 flex gap-2 text-xs leading-relaxed text-ink/85">
                  <Sparkles aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-cyan" />
                  <span>
                    {file.answer} <span className="font-mono text-[0.65rem] text-muted">[{file.path}]</span>
                  </span>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quest progression */}
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-3">
            {QUESTS.map((q, i) => (
              <li
                key={q}
                className={cn(
                  "flex items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-2 text-[0.7rem]",
                  i < quest && "border-cyan/25 text-muted",
                  i === quest && "border-cyan/60 bg-cyan/8 text-ink",
                  i > quest && "border-line text-muted",
                )}
              >
                {i < quest ? <Check aria-hidden="true" className="size-3.5 text-cyan" /> : <Flag aria-hidden="true" className={cn("size-3.5", i === quest && "text-cyan")} />}
                <span>
                  <span className="sr-only">{i < quest ? "Completed: " : i === quest ? "Current: " : "Upcoming: "}</span>
                  {q}
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => setQuest((q) => (q + 1) % QUESTS.length)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cyan/40 px-4 font-mono text-[0.7rem] text-cyan transition-colors hover:bg-cyan/10"
            >
              {quest === QUESTS.length - 1 ? "Restart Quests" : "Next Quest"}
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
      <div className="relative flex justify-center border-t border-cyan/15 py-3">
        <IllustrativeNotice tone="cyan">Illustrative concept · sample repository · in development</IllustrativeNotice>
      </div>
    </div>
  );
}
