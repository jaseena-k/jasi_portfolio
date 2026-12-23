import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button-styles";
import { profile } from "@/content/site";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-dvh items-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-[10%] top-[10%] h-[70vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.08),transparent)] blur-2xl" />
      <div className="shell relative">
        <p className="text-label text-accent-soft">Error 404 · Signal lost</p>
        <h1 className="mt-6 font-display text-[clamp(5rem,22vw,18rem)] leading-[0.85] tracking-[0.01em] text-ink">
          4<span className="accent-word">0</span>4
        </h1>
        <p className="mt-8 max-w-md text-lead text-muted">
          This page doesn’t exist. It may have moved, or the link may be mistyped.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className={buttonClasses("primary")}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to Home
          </Link>
          <a href={`mailto:${profile.email}`} className={buttonClasses("secondary")}>
            Report a Broken Link
          </a>
        </div>
      </div>
    </main>
  );
}
