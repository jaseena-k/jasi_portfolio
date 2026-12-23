"use client";

import { useEffect, useRef } from "react";
import { Expandable } from "@/components/ui/Expandable";
import { TagList } from "@/components/ui/Tag";
import type { ExperienceHighlight } from "@/content/types";
import { getGsap, MOTION_OK, MOTION_REDUCED } from "@/lib/gsap";

/**
 * Scroll-scrubbed timeline. The progress line fills as the list scrolls past
 * the reading line, and each node switches on (data-reached) as it's reached.
 */
export function ExperienceTimeline({ highlights }: { highlights: readonly ExperienceHighlight[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    if (!list || !fill) return;
    const { gsap, ScrollTrigger } = getGsap();
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-timeline-item]"));
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
        },
      );
      items.forEach((item) =>
        ScrollTrigger.create({
          trigger: item,
          start: "top 68%",
          onEnter: () => (item.dataset.reached = "true"),
          onLeaveBack: () => (item.dataset.reached = "false"),
        }),
      );
    });

    mm.add(MOTION_REDUCED, () => {
      gsap.set(fill, { scaleY: 1 });
      items.forEach((item) => (item.dataset.reached = "true"));
    });

    return () => mm.revert();
  }, []);

  return (
    <ol ref={listRef} className="relative">
      {/* Track + scrubbed fill */}
      <span aria-hidden="true" className="absolute bottom-6 left-[15px] top-2 w-px bg-line-strong md:left-[19px]" />
      <span
        ref={fillRef}
        aria-hidden="true"
        className="absolute bottom-6 left-[15px] top-2 w-px origin-top bg-[linear-gradient(180deg,var(--color-accent),var(--color-cyan))] md:left-[19px]"
      />
      {highlights.map((item, index) => (
        <li key={item.id} data-timeline-item="" data-reached="false" className="group/item relative pb-10 pl-12 last:pb-0 md:pl-16">
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 flex size-[31px] items-center justify-center rounded-full border border-line-strong bg-bg font-mono text-[0.68rem] text-muted transition-[border-color,color,box-shadow,background-color] duration-700 group-data-[reached=true]/item:border-accent group-data-[reached=true]/item:bg-[#222226] group-data-[reached=true]/item:text-ink group-data-[reached=true]/item:shadow-[0_0_0_6px_rgba(255,255,255,0.05),0_0_24px_rgba(255,255,255,0.2)] md:size-[39px]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="translate-y-0 opacity-60 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-data-[reached=true]/item:opacity-100 motion-safe:translate-y-3 motion-safe:group-data-[reached=true]/item:translate-y-0">
            <h4 className="text-title text-ink md:pt-1.5">{item.title}</h4>
            <p className="mt-2 max-w-xl text-muted">{item.summary}</p>
            <TagList items={item.tags} className="mt-5" />
            <Expandable label="Show Details" openLabel="Hide Details" className="mt-5">
              <div className="rounded-[var(--radius-lg)] border border-line bg-surface/60 p-5 md:p-6">
                <p className="text-ink/90">{item.statement}</p>
                <dl className="mt-5 grid gap-3 border-t border-line pt-5">
                  {item.details.map((d) => (
                    <div key={d.label} className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-4">
                      <dt className="text-label text-accent-soft">{d.label}</dt>
                      <dd className="text-muted">{d.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Expandable>
          </div>
        </li>
      ))}
    </ol>
  );
}
