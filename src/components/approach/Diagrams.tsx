import { Activity, Boxes, Cloud, Cpu, Database, FileText, GitBranch, Layers, MessageSquareQuote, Monitor, Rocket, Search, Server, Shield, Workflow } from "lucide-react";
import { cn } from "@/lib/utils";

type Icon = typeof Server;

function Node({ icon: Icon, label, sub, tone = "accent", className }: { icon: Icon; label: string; sub?: string; tone?: "accent" | "cyan"; className?: string }) {
  return (
    <div className={cn("group/node relative min-w-0 rounded-[var(--radius-md)] border border-line-strong bg-bg/70 p-3.5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5", tone === "accent" ? "hover:border-accent/60" : "hover:border-cyan/60", className)}>
      <span className={cn("flex size-8 items-center justify-center rounded-lg border", tone === "accent" ? "border-accent/35 bg-accent/10 text-accent-soft" : "border-cyan/35 bg-cyan/10 text-cyan")}>
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <p className="mt-3 text-sm font-semibold leading-tight text-ink">{label}</p>
      {sub ? (
        <p className="mt-1 font-mono text-[0.68rem] leading-snug text-muted" translate="no">
          {sub}
        </p>
      ) : null}
    </div>
  );
}

/** Animated connector. The dashes flow only while decorative motion is allowed (CSS handles pause/reduce). */
function Connector({ direction = "right", label, className }: { direction?: "right" | "left" | "down" | "up"; label?: string; className?: string }) {
  const vertical = direction === "down" || direction === "up";
  const reverse = direction === "left" || direction === "up";
  return (
    <div aria-hidden="true" className={cn("relative flex shrink-0 items-center justify-center", vertical ? "h-10 w-full flex-col" : "w-8 self-stretch md:w-10", className)}>
      <svg className={vertical ? "h-full w-3" : "h-3 w-full"} viewBox={vertical ? "0 0 12 40" : "0 0 40 12"} preserveAspectRatio="none">
        {vertical ? (
          <line x1="6" y1={reverse ? 40 : 0} x2="6" y2={reverse ? 0 : 40} stroke="#d4d4d8" strokeWidth="1.4" className="flow-line" vectorEffect="non-scaling-stroke" />
        ) : (
          <line x1={reverse ? 40 : 0} y1="6" x2={reverse ? 0 : 40} y2="6" stroke="#d4d4d8" strokeWidth="1.4" className="flow-line" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      {label ? <span className="absolute whitespace-nowrap rounded bg-surface px-1 font-mono text-[0.6rem] text-muted">{label}</span> : null}
    </div>
  );
}

/** Full-stack: client, API and data as one layered system with request/response flow. */
export function LayersDiagram() {
  const layers = [
    { icon: Monitor, label: "Client", sub: "Next.js · React.js · React Native", note: "Interfaces" },
    { icon: Server, label: "API", sub: "Node.js · Express.js · Socket.IO", note: "Integration" },
    { icon: Database, label: "Data", sub: "PostgreSQL · MongoDB · Prisma", note: "Persistence" },
  ];
  return (
    <div className="mx-auto flex max-w-xl flex-col">
      {layers.map((layer, i) => (
        <div key={layer.label}>
          <div className="flex items-center gap-4 rounded-[var(--radius-lg)] border border-line-strong bg-bg/70 p-4 transition-colors hover:border-accent/60">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent-soft">
              <layer.icon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{layer.label}</p>
              <p className="truncate font-mono text-[0.7rem] text-muted" translate="no">
                {layer.sub}
              </p>
            </div>
            <span className="hidden text-label text-muted sm:block">{layer.note}</span>
          </div>
          {i < layers.length - 1 ? (
            <div className="flex justify-center gap-10">
              <Connector direction="down" label="request" className="w-auto" />
              <Connector direction="up" label="response" className="w-auto" />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** AI engineering: a retrieval loop, from documents to a cited answer. */
export function RetrievalDiagram() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-col md:flex-row md:items-stretch">
        <Node icon={FileText} label="Documents" sub="PDF upload & extraction" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Layers} label="Chunks & embeddings" sub="LangChain" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Boxes} label="Vector index" sub="Pinecone" className="md:flex-1" />
      </div>
      <div className="flex md:justify-end md:pr-[14%]">
        <Connector direction="down" label="similarity search" />
      </div>
      <div className="flex flex-col md:flex-row-reverse md:items-stretch">
        <Node icon={Search} label="Retrieved context" sub="Top-matching passages" tone="cyan" className="md:flex-1" />
        <Connector direction="left" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Cpu} label="LLM response" sub="Azure OpenAI · LangGraph" tone="cyan" className="md:flex-1" />
        <Connector direction="left" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={MessageSquareQuote} label="Cited answer" sub="Passage-level citations" tone="cyan" className="md:flex-1" />
      </div>
    </div>
  );
}

/** Cloud & infrastructure: commit to production, with the edge and a feedback loop. */
export function DeliveryDiagram() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex justify-end">
        <p className="inline-flex items-center gap-2 rounded-full border border-dashed border-line-strong px-3 py-1 font-mono text-[0.68rem] text-muted">
          <Shield aria-hidden="true" className="size-3.5 text-cyan" /> Edge: Nginx · Cloudflare
        </p>
      </div>
      <div className="flex flex-col md:flex-row md:items-stretch">
        <Node icon={GitBranch} label="Commit" sub="Git" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Workflow} label="CI/CD" sub="GitHub Actions" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Boxes} label="Container" sub="Docker" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Rocket} label="Deploy" sub="Cloud Run · ECS · EC2" tone="cyan" className="md:flex-1" />
        <Connector direction="right" className="max-md:hidden" />
        <Connector direction="down" className="md:hidden" />
        <Node icon={Activity} label="Observe" sub="OpenTelemetry · Sentry" tone="cyan" className="md:flex-1" />
      </div>
      <div className="mt-4 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 border-t border-dashed border-line-strong" />
        <span className="flex items-center gap-1.5 font-mono text-[0.68rem] text-muted">
          <Cloud className="size-3.5" /> feedback into the next commit
        </span>
        <span className="h-px flex-1 border-t border-dashed border-line-strong" />
      </div>
    </div>
  );
}
