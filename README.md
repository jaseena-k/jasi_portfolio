# Jaseena K: Portfolio

Personal portfolio of **Jaseena K**, Junior Software Engineer (Calicut, Kerala, India). Built with Next.js 16
(App Router), TypeScript, Tailwind CSS v4, Motion, GSAP and Lenis (smooth scrolling).

The design system is documented in [DESIGN.md](DESIGN.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Requires Node.js 24.15 or later (Vitest 5 and jsdom 31 need it).

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next.js core-web-vitals and TypeScript rules) |
| `npm test` | Unit and component tests (Vitest and Testing Library) |
| `npm run test:e2e` | End-to-end, accessibility (axe) and SEO tests (Playwright). **Run `npm run build` first.** |
| `npm run verify` | All of the above, in order |
| `node scripts/qa-screens.mjs [url] [outDir] --sections=about,skills` | Desktop, tablet and mobile screenshots, plus console-error and overflow report |

First Playwright run: `npx playwright install chromium`.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | In production | Canonical URL for metadata, Open Graph, sitemap, robots and JSON-LD. Falls back to `http://localhost:3000`. |
| `RESEND_API_KEY` | For the contact form | [Resend](https://resend.com) API key |
| `CONTACT_TO_EMAIL` | For the contact form | Inbox that receives messages |
| `CONTACT_FROM_EMAIL` | For the contact form | Verified sender, e.g. `Portfolio <contact@your-domain.com>` |

### Contact form behaviour

`POST /api/contact` validates with the same Zod schema as the form, rate-limits to 5 messages per 10
minutes per IP (in memory, per server instance), checks a honeypot field, then sends through the Resend
REST API.

- **Not configured** (any variable missing): returns `503`. The form says the message was **not sent** and
  offers the email address. It never pretends to succeed.
- Provider errors and timeouts return `502` with a retry or email suggestion.

To test without a domain, Resend accepts `onboarding@resend.dev` as the sender. It delivers only to the
address of the Resend account owner.

## Editing content

All facts live in typed files under `src/content/`. Components never hard-code profile data.

| File | Contents |
|---|---|
| `site.ts` | Name, role, location, intro, email, resume-request link, portrait, social profiles, nav, SEO |
| `experience.ts` | The Mentrex role and its three highlights |
| `skills.ts` | Technology ecosystem categories and their relationships |
| `projects.ts` | Contextify, Repo Quest, Salonee and the RAG pipeline stages |
| `approach.ts`, `education.ts`, `about.ts` | Remaining sections |

`tests/unit/content.test.ts` checks this content against the CV: every CV skill appears exactly once, there
are exactly three experience highlights, there are no proficiency levels, and no unverified link is
rendered. It also guards privacy: the profile has no phone number and no CV file.

### Privacy

The phone number is **not** published anywhere, and the CV PDF is **not** served, because the CV contains the
phone number. Every "Request Resume" button opens an email to the owner with the subject "Resume request".
Do not add `public/cv/` or a `tel:` link back; the e2e smoke test fails if either reappears.

## ⚠️ Owner verification checklist

These items were **not** confirmed during the build and need a human check before publishing:

1. **GitHub and LinkedIn URLs.** Only the usernames (`jaseena-k`) were provided. The URLs in
   `src/content/site.ts` follow the standard profile pattern and are flagged `verified: false`. Open them,
   confirm they are the right profiles, then set `verified: true`.
2. **Project links.** No repository or live URLs were provided, so project links are hidden. Add real
   URLs in `src/content/projects.ts` and set `verified: true`; they then appear inside each project’s
   details panel.
3. **About copy.** `src/content/about.ts` is derived strictly from the CV and the brief. Review the wording,
   especially "How I build".
4. **`NEXT_PUBLIC_SITE_URL`.** Set it at deploy time, otherwise canonical and Open Graph URLs point to
   localhost.

## Project structure

```
src/
  app/            layout, page, metadata routes (sitemap, robots, manifest, OG image, icons),
                  404, error boundaries, /api/contact
  assets/         portrait (static import for next/image)
  components/
    sections/     one component per page section
    hero/         landing stage: giant word, cut-out portrait, name block
    ecosystem/    tech-stack accordion and connected technology map
    experience/   GSAP-scrubbed timeline
    projects/     Contextify preview and pipeline, Repo Quest explorer, Salonee phones
    approach/     interactive system diagrams
    contact/      form and copy-email control
    layout/       nav, preloader, footer, scroll progress, cursor glow
    providers/    motion preference (reduced or paused), preloader state, smooth scroll (Lenis)
    ui/           shared primitives (reveal, split heading, tags, expandable, tilt, magnetic)
  content/        typed content: the single source of truth
  lib/            motion tokens, GSAP setup, contact schema and handler, env, structured data, fonts
tests/
  unit/           content, schema, handler, SEO, component tests
  e2e/            smoke, accessibility and SEO tests
```

## Known notes

- The rate limiter is per server instance. If the site is ever under real abuse, move it to a shared store
  such as Upstash.
