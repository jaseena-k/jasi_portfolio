import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const base =
  "group/btn relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[0.9375rem] font-semibold tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] focus-visible:outline-offset-4 disabled:opacity-60 select-none";

const variants: Record<ButtonVariant, string> = {
  // Signal-red pill: white on #f5f5f5 is 4.8:1 (AA). Glows on hover.
  primary:
    "bg-accent text-bg hover:bg-[#ffffff] hover:shadow-[0_0_0_1px_rgba(228,228,231,0.33),0_12px_40px_-8px_rgba(255,255,255,0.36)] active:scale-[0.98]",
  secondary:
    "border border-line-strong bg-surface/40 text-ink backdrop-blur-sm hover:border-accent/70 hover:bg-elevated active:scale-[0.98]",
  ghost: "text-ink hover:text-accent-soft px-0 min-h-11",
};

export function buttonClasses(variant: ButtonVariant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

/** Round 44px icon control: social links, menu toggles, utility buttons. */
export const iconButtonClasses =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface/50 text-ink transition-[background-color,border-color,color] duration-300 hover:border-accent/70 hover:bg-elevated hover:text-white";
