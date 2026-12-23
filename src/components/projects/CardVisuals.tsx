import { Bell, FileText, Quote } from "lucide-react";
import type { Project } from "@/content/types";

/*
 * Lightweight, static card thumbnails. Abstract sketches of each project,
 * labelled "Illustrative" on the card. The full interactive previews open in
 * the project dialog.
 */

function ContextifyVisual() {
  return (
    <div className="absolute inset-0 grid grid-cols-[38%_1fr] gap-3 p-5">
      <div className="space-y-2 rounded-lg border border-line bg-bg/70 p-2.5">
        {["guide.pdf", "policy.pdf", "notes.pdf"].map((doc, i) => (
          <p key={doc} className={`flex items-center gap-1.5 rounded px-1.5 py-1 font-mono text-[0.6rem] ${i === 0 ? "bg-accent/15 text-ink" : "text-muted"}`}>
            <FileText aria-hidden="true" className="size-3 shrink-0" />
            {doc}
          </p>
        ))}
      </div>
      <div className="flex flex-col justify-center gap-2">
        <span className="ml-auto h-5 w-3/4 rounded-full rounded-br-sm bg-elevated" />
        <div className="rounded-xl rounded-bl-sm border border-line bg-bg/80 p-2.5">
          <span className="block h-1.5 w-11/12 rounded bg-line-strong" />
          <span className="mt-1.5 block h-1.5 w-8/12 rounded bg-line-strong" />
          <span className="mt-2 inline-flex items-center gap-1 rounded bg-accent/20 px-1.5 py-0.5 font-mono text-[0.55rem] text-accent-soft">
            <Quote aria-hidden="true" className="size-2.5" /> p.4
          </span>
        </div>
      </div>
    </div>
  );
}

function RepoQuestVisual() {
  return (
    <div className="absolute inset-0 p-5">
      <svg viewBox="0 0 320 180" className="size-full" aria-hidden="true" focusable="false">
        <g fontFamily="var(--font-mono)" fontSize="10">
          {[
            ["app/", 16, 30],
            ["api/", 28, 54],
            ["services/", 28, 78],
            ["db/", 16, 102],
          ].map(([t, x, y]) => (
            <text key={t as string} x={x as number} y={y as number} fill="#a3a3a8">
              {t as string}
            </text>
          ))}
        </g>
        <path d="M150 50 C 190 50, 190 95, 230 95" fill="none" stroke="#a1a1aa" strokeWidth="1.5" />
        <path d="M150 50 C 190 50, 190 140, 260 140" fill="none" stroke="#2e2e33" strokeWidth="1.2" />
        <path d="M230 95 C 250 95, 250 140, 260 140" fill="none" stroke="#a1a1aa" strokeOpacity="0.6" strokeWidth="1.2" />
        {[
          [150, 50, "app"],
          [230, 95, "api"],
          [260, 140, "db"],
        ].map(([x, y, t]) => (
          <g key={t as string}>
            <rect x={(x as number) - 26} y={(y as number) - 11} width="52" height="22" rx="5" fill="#141416" stroke="#a1a1aa" strokeOpacity="0.7" />
            <text x={x as number} y={(y as number) + 3.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="#f4f4f5">
              {t as string}
            </text>
          </g>
        ))}
        <rect x="16" y="140" width="96" height="20" rx="10" fill="none" stroke="#a1a1aa" strokeOpacity="0.6" />
        <text x="64" y="153.5" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="#a1a1aa">
          Quest 2 / 3
        </text>
      </svg>
    </div>
  );
}

function SaloneeVisual() {
  return (
    <div className="absolute inset-0 flex items-end justify-center">
      <div className="relative h-[88%] w-[46%] rounded-t-[1.4rem] border border-b-0 border-white/12 bg-[#0d0c0c] p-1.5">
        <div className="relative size-full overflow-hidden rounded-t-[1.1rem] bg-[radial-gradient(120%_80%_at_30%_0%,rgba(255,255,255,0.18),transparent_60%),#0b0c12]">
          <span className="absolute left-1/2 top-1.5 h-2.5 w-10 -translate-x-1/2 rounded-full bg-black" />
          <p className="pt-7 text-center font-display text-2xl text-ink">9:41</p>
          <div className="absolute inset-x-2 top-[52%] rounded-lg border border-white/10 bg-white/10 p-2">
            <p className="flex items-center gap-1 text-[0.55rem] font-semibold uppercase tracking-wide text-ink/80">
              <span className="flex size-3.5 items-center justify-center rounded bg-accent">
                <Bell aria-hidden="true" className="size-2 text-bg" />
              </span>
              Salonee
            </p>
            <p className="mt-1 text-[0.62rem] font-semibold text-ink">New booking received</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardVisual({ id }: { id: Project["id"] }) {
  if (id === "contextify") return <ContextifyVisual />;
  if (id === "repo-quest") return <RepoQuestVisual />;
  return <SaloneeVisual />;
}
