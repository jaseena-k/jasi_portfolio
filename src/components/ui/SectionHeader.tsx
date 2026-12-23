import { cn } from "@/lib/utils";
import { IndexRail } from "./IndexRail";
import { Reveal } from "./Reveal";
import { SplitHeading, type HeadingSegment } from "./SplitHeading";

interface SectionHeaderProps {
  index: string;
  label: string;
  headingId: string;
  segments: HeadingSegment[];
  intro?: string;
  className?: string;
  aside?: React.ReactNode;
}

/** Index rail + oversized split heading + optional intro. Shared by every section. */
export function SectionHeader({ index, label, headingId, segments, intro, className, aside }: SectionHeaderProps) {
  return (
    <header className={cn("mb-8 md:mb-12", className)}>
      <IndexRail index={index} label={label} />
      <div className="mt-6 grid gap-6 md:mt-8 lg:grid-cols-12 lg:items-start">
        <SplitHeading
          as="h2"
          id={headingId}
          segments={segments}
          className="text-display-lg text-ink lg:col-span-8"
        />
        {intro || aside ? (
          <div className="lg:col-span-4 lg:pt-1">
            {intro ? (
              <Reveal as="p" delay={0.25} className="max-w-md text-lead text-muted">
                {intro}
              </Reveal>
            ) : null}
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  );
}
