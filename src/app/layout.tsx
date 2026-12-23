import type { Metadata, Viewport } from "next";
import { CursorGlow } from "@/components/layout/CursorGlow";
import { Preloader } from "@/components/layout/Preloader";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { SiteNav } from "@/components/layout/SiteNav";
import { SkipLink } from "@/components/layout/SkipLink";
import { AppProviders } from "@/components/providers/AppProviders";
import { getSiteUrl, profile, seo } from "@/content/site";
import { fontVariables } from "@/lib/fonts";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/structured-data";
import "lenis/dist/lenis.css";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seo.title, template: `%s | ${profile.name}` },
  description: seo.description,
  keywords: [...seo.keywords],
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title: seo.title,
    description: seo.description,
    locale: "en_IN",
    firstName: "Jaseena",
    lastName: "K",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#070708",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before first paint: marks JS as available (so reveal styles apply),
 * skips the preloader for the rest of the session, and restores a paused-motion preference.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.remove('no-js');try{if(sessionStorage.getItem('jk-preloaded')==='1')d.dataset.preloaded='1';if(localStorage.getItem('jk-motion-paused')==='1')d.dataset.motion='paused';}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} no-js`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="grain min-h-dvh overflow-x-clip">
        <SkipLink />
        <AppProviders>
          <Preloader />
          <ScrollProgress />
          <CursorGlow />
          <SiteNav />
          {children}
        </AppProviders>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildPersonJsonLd(siteUrl)) }}
        />
      </body>
    </html>
  );
}
