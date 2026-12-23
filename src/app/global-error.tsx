"use client";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the
 * whole document, so styles are inline (globals.css may not have loaded).
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#070708", color: "#f5f5f5", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 480, padding: 32 }}>
          <p style={{ color: "#ff7a85", letterSpacing: 2, textTransform: "uppercase", fontSize: 12 }}>Something went wrong</p>
          <h1 style={{ fontSize: 40, lineHeight: 1.1, margin: "16px 0" }}>The site couldn’t load.</h1>
          <p style={{ color: "#a3a3a8", lineHeight: 1.6 }}>Refresh the page or try again in a moment.</p>
          {error.digest ? <p style={{ color: "#a3a3a8", fontFamily: "monospace", fontSize: 12 }}>Reference: {error.digest}</p> : null}
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, minHeight: 48, padding: "0 24px", borderRadius: 999, border: 0, background: "#f5f5f5", color: "#070708", fontWeight: 600, cursor: "pointer" }}
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
