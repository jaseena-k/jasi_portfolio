"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/button-styles";
import { profile } from "@/content/site";

/** Route-level error boundary: keeps the layout (nav, fonts) and offers recovery. */
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] Unhandled render error", error);
  }, [error]);

  return (
    <main id="main" className="flex min-h-dvh items-center">
      <div className="shell">
        <p className="text-label text-danger">Something went wrong</p>
        <h1 className="mt-6 text-display-lg text-ink">
          This section failed to <span className="accent-word">load.</span>
        </h1>
        <p className="mt-6 max-w-md text-lead text-muted">
          Try again. If it keeps happening, email <a className="text-ink underline underline-offset-4" href={`mailto:${profile.email}`}>{profile.email}</a>.
        </p>
        {error.digest ? <p className="mt-4 font-mono text-xs text-muted">Reference: {error.digest}</p> : null}
        <button type="button" onClick={reset} className={buttonClasses("primary", "mt-10")}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Try Again
        </button>
      </div>
    </main>
  );
}
