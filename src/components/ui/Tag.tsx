import { cn } from "@/lib/utils";

export function Tag({ children, className, tone = "default" }: { children: React.ReactNode; className?: string; tone?: "default" | "accent" | "cyan" }) {
  return (
    <span
      translate="no"
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.72rem] leading-5 tracking-[0.02em]",
        tone === "default" && "border-line-strong bg-surface/60 text-muted",
        tone === "accent" && "border-accent/40 bg-accent/10 text-accent-soft",
        tone === "cyan" && "border-cyan/40 bg-cyan/10 text-cyan",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function TagList({ items, className, tone }: { items: readonly string[]; className?: string; tone?: "default" | "accent" | "cyan" }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Technologies">
      {items.map((item) => (
        <li key={item}>
          <Tag tone={tone}>{item}</Tag>
        </li>
      ))}
    </ul>
  );
}
