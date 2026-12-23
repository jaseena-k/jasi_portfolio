"use client";

import { ArrowRight, Plus } from "lucide-react";
import { motion, useMotionValue } from "motion/react";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { getLenis } from "@/components/providers/SmoothScroll";
import { ecosystem, ecosystemCore, ecosystemLinks, getConnections } from "@/content/skills";
import type { EcosystemCategoryId } from "@/content/types";
import { EASE_OUT_EXPO, panelIn, riseIn, staggerChildren, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CENTER, edgePath, MAP_H, MAP_W, NODE_POSITIONS, pct } from "./layout";

const labelOf = (id: EcosystemCategoryId) => ecosystem.find((c) => c.id === id)?.label ?? id;

/** Matches the panel's height animation, so follow-up work runs once the layout has settled. */
const PANEL_MS = 600;
/** Scroll distance per layer while the list is pinned, as a share of the (small) viewport height. */
const STEP_VH = 0.5;
/** The first layer starts opening this far (share of the viewport) before the list pins. */
const LEAD_VH = 0.12;
/** Breathing room under the pinned view (the nav side gets the same 1rem from its CSS offset). */
const PIN_GAP_PX = 16;
/** Height of the progress row under the pinned list (matches its `h-8` class). */
const PROGRESS_H = 32;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

interface ScrollPlan {
  /**
   * full: every layer header stays visible while pinned (desktop, tall screens).
   * focus: only the open layer is shown while pinned, with a step counter (phones, short screens).
   */
  kind: "full" | "focus";
  /** The section heading stays pinned above the list (there is room for it). */
  pinHeading: boolean;
  /** Two-column layout: the map sits beside the list and pins with it. */
  beside: boolean;
  /** Height of the pinned list box (its tallest state, or the map if taller), in pixels. */
  pinned: number;
  /** Height the heading takes up, its bottom margin included. */
  headBlock: number;
  /** Viewport offsets of the pinned heading and list: the pinned view is centred under the nav. */
  headTop: number;
  listTop: number;
  /** Pixel height of the scroll track that the list stays pinned in. */
  trackHeight: number;
  /** Scroll distance per layer, in pixels. */
  step: number;
}

const samePlan = (a: ScrollPlan | null, b: ScrollPlan | null) =>
  a === b || (a !== null && b !== null && (Object.keys(a) as (keyof ScrollPlan)[]).every((key) => a[key] === b[key]));

/**
 * Technology accordion. Every layer starts collapsed and only one is open at a time.
 *
 * Scroll mode (default): the list pins below the nav and each layer opens, then closes,
 * as the visitor scrolls through the section. Clicking a layer scrolls to its step. The pinned
 * view is centred in the space under the nav, and keeps the section heading in view when there is
 * room for it. When the whole list plus the tallest layer does not fit, the pinned view shows only
 * the open layer ("focus") with a step counter.
 * Manual mode (reduced motion, or a screen too short even for focus): a click-to-open accordion.
 *
 * Collapsed panels stay in the DOM (indexable) but are `inert`, so they are neither
 * focusable nor announced. The map on the right highlights the open layer.
 */
export function EcosystemExplorer({ heading }: { heading?: ReactNode }) {
  const { reduced } = useMotionPreference();
  const [openId, setOpenId] = useState<EcosystemCategoryId | null>(null);
  const [measuredPlan, setPlan] = useState<ScrollPlan | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const svhProbeRef = useRef<HTMLDivElement>(null);
  const navProbeRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const mapColRef = useRef<HTMLDivElement>(null);
  const mapCardRef = useRef<HTMLDivElement>(null);
  const headerRefs = useRef<Partial<Record<EcosystemCategoryId, HTMLButtonElement | null>>>({});
  const shiftRef = useRef<{ oldHeight: number } | null>(null);
  const progress = useMotionValue(0);
  const baseId = useId();
  const connectedIds = new Set(openId ? getConnections(openId).map((c) => c.peer) : []);
  const idle = openId === null;
  // Reduced motion always means manual mode, whatever was measured before.
  const plan = reduced ? null : measuredPlan;
  const scrollMode = plan !== null;
  const openIndex = ecosystem.findIndex((c) => c.id === openId);
  /** Focus view: while a layer is open, the other headers tuck away. */
  const focusing = plan?.kind === "focus" && openId !== null;

  const headerId = (id: string) => `${baseId}-head-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  /* Decide the mode: scroll mode only when the tallest open layer fits under the nav. */
  useEffect(() => {
    if (reduced) return;
    let lastWidth = -1;
    let lastSvh = -1;

    const measure = (force = false) => {
      const sticky = stickyRef.current;
      const trackEl = trackRef.current;
      const probe = svhProbeRef.current;
      const navProbe = navProbeRef.current;
      if (!sticky || !trackEl || !probe || !navProbe) return;
      // `100svh` stays put while mobile browser bars show and hide, so the plan does not jump mid-scroll.
      const svh = probe.offsetHeight;
      if (!force && window.innerWidth === lastWidth && svh === lastSvh) return;
      lastWidth = window.innerWidth;
      lastSvh = svh;

      // Top of the space under the fixed nav.
      const navTop = navProbe.offsetHeight;
      const rows = Array.from(sticky.querySelectorAll<HTMLElement>("[data-eco-row]"));
      // Natural sizes: collapsed wrappers clip their content but do not change its own height.
      const headerHeights = rows.map((row) => (row.querySelector("h3")?.offsetHeight ?? 0) + 1);
      const tallestPanel = Math.max(...rows.map((row) => row.querySelector<HTMLElement>("[data-eco-panel-body]")?.offsetHeight ?? 0));
      const full = 1 + headerHeights.reduce((a, b) => a + b, 0) + tallestPanel + PROGRESS_H;
      const focus = 1 + Math.max(...headerHeights) + tallestPanel + PROGRESS_H;
      const headBlock = headRef.current?.offsetHeight ?? 0;
      const mapCol = mapColRef.current;
      const beside = mapCol !== null && Math.abs(mapCol.getBoundingClientRect().top - trackEl.getBoundingClientRect().top) < 1;
      const mapHeight = beside ? (mapCardRef.current?.offsetHeight ?? 0) : 0;
      const available = svh - navTop - PIN_GAP_PX;
      const step = svh * STEP_VH;

      const fits = (list: number, withHeading: boolean) => (withHeading ? headBlock : 0) + Math.max(list, mapHeight) <= available;
      const make = (kind: ScrollPlan["kind"], list: number, pinHeading: boolean): ScrollPlan => {
        const pinned = Math.ceil(Math.max(list, mapHeight));
        const above = pinHeading ? headBlock : 0;
        const headTop = navTop + Math.max(0, Math.floor((available - above - pinned) / 2));
        return {
          kind,
          pinHeading,
          beside,
          pinned,
          headBlock,
          headTop,
          listTop: headTop + above,
          trackHeight: Math.ceil(pinned + ecosystem.length * step),
          step,
        };
      };

      const next: ScrollPlan | null =
        headBlock > 0 && fits(full, true)
          ? make("full", full, true)
          : fits(full, false)
            ? make("full", full, false)
            : fits(focus, false)
              ? make("focus", focus, false)
              : null;

      setPlan((prev) => {
        if (samePlan(prev, next)) return prev;
        // Visitor is already below the section (deep link, reload): keep their place when the track resizes.
        shiftRef.current = trackEl.getBoundingClientRect().bottom < 0 ? { oldHeight: trackEl.offsetHeight } : null;
        return next;
      });
    };

    const onResize = () => measure();
    measure(true);
    document.fonts?.ready.then(() => measure(true)).catch(() => {});
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [reduced]);

  /* After the track height changes: keep the visitor's place and let ScrollTrigger re-measure. */
  useLayoutEffect(() => {
    const track = trackRef.current;
    const pending = shiftRef.current;
    shiftRef.current = null;
    if (track && pending) {
      const delta = track.offsetHeight - pending.oldHeight;
      if (delta) window.scrollBy(0, delta);
    }
    const id = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    return () => cancelAnimationFrame(id);
  }, [plan]);

  /* Scroll mode: the scroll position decides which layer is open. */
  useEffect(() => {
    if (!plan) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track) return;
      const scrolled = plan.listTop - track.getBoundingClientRect().top;
      const total = ecosystem.length * plan.step;
      progress.set(clamp(scrolled / total, 0, 1));
      const next =
        scrolled < -plan.step * (LEAD_VH / STEP_VH)
          ? null
          : ecosystem[clamp(Math.floor(Math.max(0, scrolled) / plan.step), 0, ecosystem.length - 1)].id;
      setOpenId((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [plan, progress]);

  /** Scroll mode: bring layer `index` to the middle of its step. */
  const scrollToStep = (index: number) => {
    const track = trackRef.current;
    if (!plan || !track) return;
    const y = window.scrollY + track.getBoundingClientRect().top - plan.listTop + (index + 0.5) * plan.step;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 0.9, force: true });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const onHeaderClick = (id: EcosystemCategoryId, index: number) => {
    if (scrollMode) scrollToStep(index);
    else setOpenId((current) => (current === id ? null : id));
  };

  /** "Connects to": open the peer, move focus to its header and bring it into view. */
  const jumpTo = (id: EcosystemCategoryId) => {
    const header = headerRefs.current[id];
    header?.focus({ preventScroll: true });
    if (scrollMode) {
      scrollToStep(ecosystem.findIndex((c) => c.id === id));
      return;
    }
    setOpenId(id);
    window.setTimeout(() => {
      if (!header) return;
      const { top, bottom } = header.getBoundingClientRect();
      if (top >= 80 && bottom <= window.innerHeight) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(header, { duration: 0.8, force: true });
      else header.scrollIntoView?.({ block: "start", behavior: "smooth" });
    }, PANEL_MS + 20);
  };

  const headPin = plan?.pinHeading ? plan : null;

  return (
    <div
      className="relative"
      data-mode={plan ? plan.kind : "manual"}
      data-heading={headPin ? "pinned" : undefined}
      // The pinned heading leaves the flow (see below): keep its space so nothing shifts.
      style={headPin ? { paddingTop: headPin.headBlock } : undefined}
    >
      {/* Measure the small viewport height (stable while mobile browser bars move) and the nav offset. */}
      <div ref={svhProbeRef} aria-hidden="true" className="pointer-events-none invisible fixed left-0 top-0 h-[100svh] w-px" />
      <div
        ref={navProbeRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 h-[calc(var(--nav-h)+1rem)] w-px"
      />

      {heading ? (
        // Pinned heading: it sticks inside its own track, sized so it lets go at the same moment as the list.
        <div
          className={headPin ? "pointer-events-none absolute inset-x-0 top-0" : undefined}
          style={headPin ? { height: headPin.headBlock + headPin.trackHeight - headPin.pinned } : undefined}
        >
          <div
            ref={headRef}
            className={cn("flow-root", headPin && "pointer-events-auto sticky")}
            style={headPin ? { top: headPin.headTop } : undefined}
          >
            {heading}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Layers: collapsed until reached (scroll mode) or opened (manual mode) */}
        <div
          ref={trackRef}
          data-eco-track=""
          data-step={plan ? plan.step : undefined}
          className="min-w-0 lg:col-span-6"
          style={plan ? { height: plan.trackHeight } : undefined}
        >
          {/* A fixed-size box while pinned, so it lets go at the same scroll position whichever layer is open. */}
          <div
            ref={stickyRef}
            data-eco-pinned=""
            className="sticky top-[calc(var(--nav-h)+1rem)]"
            style={plan ? { top: plan.listTop, minHeight: plan.pinned } : undefined}
          >
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              variants={staggerChildren(0.07)}
              className="border-t border-line"
            >
              {ecosystem.map((category, index) => {
                const open = category.id === openId;
                const connections = getConnections(category.id);
                return (
                  <motion.div
                    key={category.id}
                    variants={riseIn}
                    data-reveal=""
                    data-eco-row=""
                    className={cn("border-line", focusing && !open ? "border-b-0" : "border-b")}
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        height: focusing && !open ? 0 : "auto",
                        opacity: focusing && !open ? 0 : 1,
                      }}
                      transition={{
                        duration: PANEL_MS / 1000,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="overflow-hidden"
                      inert={focusing && !open}
                    >
                      <h3>
                        <button
                          ref={(el) => {
                            headerRefs.current[category.id] = el;
                          }}
                          id={headerId(category.id)}
                          type="button"
                          aria-expanded={open}
                          aria-controls={panelId(category.id)}
                          onClick={() => onHeaderClick(category.id, index)}
                          className={cn(
                            "group/row relative isolate flex w-full items-center gap-4 px-2 py-2.5 text-left transition-colors duration-300",
                            open ? "text-ink" : "text-muted hover:text-ink",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(255,255,255,0.06),transparent_80%)] transition-opacity duration-500",
                              open ? "opacity-100" : "opacity-0 group-hover/row:opacity-60",
                            )}
                          />
                          <span className={cn("font-mono text-xs tabular", open ? "text-accent-soft" : "text-muted")}>
                            {category.index}
                          </span>{" "}
                          <span className="font-display text-lg tracking-[0.01em] lg:text-xl">{category.label}</span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "ml-auto inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-line-strong transition-[transform,border-color,background-color] duration-500 ease-[var(--ease-out-expo)] group-hover/row:border-accent/70",
                              open && "rotate-45 border-accent/70 bg-accent/15",
                            )}
                          >
                            <Plus className="size-3.5" />
                          </span>
                        </button>
                      </h3>
                    </motion.div>

                    <motion.div
                      id={panelId(category.id)}
                      role="region"
                      aria-labelledby={headerId(category.id)}
                      initial={false}
                      animate={{
                        height: open ? "auto" : 0,
                        opacity: open ? 1 : 0,
                      }}
                      transition={{
                        duration: PANEL_MS / 1000,
                        ease: EASE_OUT_EXPO,
                      }}
                      // Manual mode changes the page height: let scroll-driven animations (GSAP ScrollTrigger)
                      // re-measure. Scroll mode keeps a fixed track height, so there is nothing to refresh.
                      onAnimationComplete={() => {
                        if (!scrollMode) window.dispatchEvent(new Event("resize"));
                      }}
                      className="overflow-hidden"
                      inert={!open}
                    >
                      <div data-eco-panel-body="" className="px-2 pb-4 pt-0.5 lg:pl-[2.4rem]">
                        <p className="max-w-md text-muted">{category.description}</p>
                        <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${category.label} technologies`}>
                          {category.items.map((item) => (
                            <li
                              key={item.name}
                              translate="no"
                              className="rounded-[var(--radius-md)] border border-line-strong bg-surface/70 px-3 py-1.5 text-[0.9375rem]"
                            >
                              <span className="font-medium text-ink">{item.name}</span>
                              {item.services ? (
                                <span className="block font-mono text-[0.68rem] leading-5 text-muted">{item.services.join(" · ")}</span>
                              ) : null}
                            </li>
                          ))}
                        </ul>

                        {connections.length ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                            <span className="mr-1 text-label text-muted">Connects to</span>
                            {connections.map((connection) => (
                              <button
                                key={connection.peer}
                                type="button"
                                title={connection.label}
                                onClick={() => jumpTo(connection.peer)}
                                className="group/peer inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[0.8125rem] text-ink transition-colors hover:border-accent/60 hover:text-accent-soft"
                              >
                                {labelOf(connection.peer)}
                                <span className="sr-only">: {connection.label}</span>
                                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover/peer:translate-x-0.5" />
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </motion.div>

            {scrollMode ? (
              <div data-eco-progress="" aria-hidden="true" className="flex h-8 items-center gap-3 pt-2">
                <span className="relative h-px flex-1 overflow-hidden bg-line">
                  <motion.span className="absolute inset-0 origin-left bg-accent-soft" style={{ scaleX: progress }} />
                </span>
                <span className="font-mono text-xs tabular text-muted">
                  <span className={openIndex >= 0 ? "text-ink" : undefined}>{String(openIndex + 1).padStart(2, "0")}</span> /{" "}
                  {String(ecosystem.length).padStart(2, "0")}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Connected map */}
        <div ref={mapColRef} className="min-w-0 lg:col-span-6">
          {/* Pinned beside the list, the same size box so both let go together; never taller than the
            space under the nav (800:560 map ⇒ width ≤ height × 10/7). */}
          <div
            className="lg:sticky lg:top-[calc(var(--nav-h)+1rem)] lg:mx-auto lg:max-w-[calc((100svh-var(--nav-h)-2rem)*10/7)]"
            style={plan?.beside ? { top: plan.listTop, minHeight: plan.pinned } : undefined}
          >
            <motion.div
              ref={mapCardRef}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              variants={panelIn}
              data-reveal=""
              className="relative overflow-hidden rounded-[var(--radius-xl)] border border-line bg-[radial-gradient(70%_60%_at_50%_50%,rgba(255,255,255,0.05),transparent_70%),var(--color-surface)]"
            >
              <div
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:40px_40px]"
                aria-hidden="true"
              />
              <div className="relative aspect-[800/560] w-full" aria-hidden="true">
                <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 size-full" focusable="false">
                  <defs>
                    <linearGradient id="eco-edge" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#d4d4d8" />
                      <stop offset="100%" stopColor="#a1a1aa" />
                    </linearGradient>
                    <radialGradient id="eco-core" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f5f5f5" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#f5f5f5" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Spokes to the language core */}
                  {ecosystem.map((c) => {
                    const p = NODE_POSITIONS[c.id];
                    const on = c.id === openId;
                    return (
                      <line
                        key={`spoke-${c.id}`}
                        x1={CENTER.x}
                        y1={CENTER.y}
                        x2={p.x}
                        y2={p.y}
                        stroke={on ? "#d4d4d8" : "#333336"}
                        strokeOpacity={on ? 0.7 : 0.8}
                        strokeWidth={1}
                        strokeDasharray="2 6"
                      />
                    );
                  })}

                  {/* Relationship edges */}
                  {ecosystemLinks.map((link) => {
                    const on = link.from === openId || link.to === openId;
                    const d = edgePath(link);
                    return (
                      <g key={`${link.from}-${link.to}`}>
                        <path
                          d={d}
                          fill="none"
                          stroke={on ? "url(#eco-edge)" : "#333336"}
                          strokeWidth={on ? 1.6 : 1}
                          strokeOpacity={on ? 0.9 : 0.9}
                        />
                        {on ? (
                          <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={1.6} className="flow-line" />
                        ) : null}
                      </g>
                    );
                  })}

                  <circle cx={CENTER.x} cy={CENTER.y} r={120} fill="url(#eco-core)" />
                  <circle cx={CENTER.x} cy={CENTER.y} r={62} fill="#111112" stroke="#f5f5f5" strokeOpacity={0.6} />
                  <circle cx={CENTER.x} cy={CENTER.y} r={74} fill="none" stroke="#333336" strokeDasharray="1 5" />

                  {ecosystem.map((c) => {
                    const p = NODE_POSITIONS[c.id];
                    const on = c.id === openId;
                    const linked = connectedIds.has(c.id);
                    return (
                      <g key={`node-${c.id}`} opacity={on || linked || idle ? 1 : 0.45} style={{ transition: "opacity 400ms" }}>
                        {on ? <circle cx={p.x} cy={p.y} r={44} fill="#f5f5f5" fillOpacity={0.18} className="pulse-ring" /> : null}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={30}
                          fill={on ? "#222226" : "#111112"}
                          stroke={on ? "#d4d4d8" : linked ? "#a1a1aa" : "#333336"}
                          strokeWidth={on ? 1.5 : 1}
                        />
                        <circle cx={p.x} cy={p.y} r={4} fill={on ? "#ffffff" : linked ? "#a1a1aa" : "#5e5e63"} />
                      </g>
                    );
                  })}
                </svg>

                {/* HTML labels: crisper type than SVG text and responsive sizing */}
                <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
                  <span className="text-[0.6rem] font-mono uppercase tracking-[0.12em] text-accent-soft sm:text-label">
                    {ecosystemCore.label}
                  </span>
                  <span className="mt-1 hidden font-mono text-[0.68rem] leading-4 text-muted sm:block">
                    {ecosystemCore.items.map((l) => (
                      <span key={l} className="block" translate="no">
                        {l}
                      </span>
                    ))}
                  </span>
                </div>
                {ecosystem.map((c) => {
                  const p = NODE_POSITIONS[c.id];
                  const on = c.id === openId;
                  const above = p.y > CENTER.y;
                  return (
                    <span
                      key={`label-${c.id}`}
                      className={cn(
                        "absolute -translate-x-1/2 whitespace-nowrap font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors duration-300 sm:text-[0.7rem]",
                        on ? "text-ink" : "text-muted",
                      )}
                      style={{
                        left: pct(p.x, MAP_W),
                        top: above ? `calc(${pct(p.y, MAP_H)} + 7.5%)` : `calc(${pct(p.y, MAP_H)} - 11.5%)`,
                      }}
                    >
                      {c.shortLabel}
                    </span>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
